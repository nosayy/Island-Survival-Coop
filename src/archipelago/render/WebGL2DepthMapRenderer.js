const VERTEX_SHADER = "#version 300 es\nlayout(location = 0) in vec2 aPosition;\nlayout(location = 1) in float aDepth;\nlayout(location = 2) in vec4 aColor;\nout vec4 vColor;\nvoid main() { gl_Position = vec4(aPosition, aDepth * 2.0 - 1.0, 1.0); vColor = aColor; }";
const FRAGMENT_SHADER = "#version 300 es\nprecision highp float;\nin vec4 vColor;\nout vec4 outColor;\nvoid main() { outColor = vColor; }";
const COMPOSITE_VERTEX_SHADER = "#version 300 es\nlayout(location = 0) in vec2 aPosition;\nlayout(location = 1) in vec2 aUv;\nuniform vec4 uRect;\nout vec2 vUv;\nvoid main() { gl_Position = vec4(uRect.xy + (aPosition * 0.5 + 0.5) * uRect.zw, 0.0, 1.0); vUv = aUv; }";
const COMPOSITE_FRAGMENT_SHADER = "#version 300 es\nprecision highp float;\nuniform sampler2D uColor;\nuniform sampler2D uDepth;\nin vec2 vUv;\nout vec4 outColor;\nvoid main() { vec4 color = texture(uColor, vUv); float depth = texture(uDepth, vUv).r; if (color.a <= 0.001 || depth >= 0.999999) discard; gl_FragDepth = depth; outColor = color; }";

const FLOATS_PER_VERTEX = 7;
const STRIDE_BYTES = FLOATS_PER_VERTEX * Float32Array.BYTES_PER_ELEMENT;

export function validateDepthGeometry(vertices) {
  if (!vertices || typeof vertices.length !== "number" || vertices.length % FLOATS_PER_VERTEX !== 0 ||
      vertices.length % (FLOATS_PER_VERTEX * 3) !== 0) {
    throw new TypeError("Depth geometry must contain complete triangles with 7 floats per vertex");
  }
  const data = vertices instanceof Float32Array ? vertices : Float32Array.from(vertices);
  for (let i = 0; i < data.length; i += FLOATS_PER_VERTEX) {
    const [x, y, depth, red, green, blue, alpha] = data.subarray(i, i + FLOATS_PER_VERTEX);
    if (![x, y, depth, red, green, blue, alpha].every(Number.isFinite) ||
        x < -1 || x > 1 || y < -1 || y > 1 || depth < 0 || depth > 1 ||
        [red, green, blue, alpha].some(value => value < 0 || value > 1)) {
      throw new RangeError("Depth geometry values must be finite and normalized to clip/depth/color ranges");
    }
  }
  return data;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to allocate WebGL shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "Unknown shader compile error";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(gl, vertexSource, fragmentSource) {
  let vertex = null;
  let fragment = null;
  let program = null;
  try {
    vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    program = gl.createProgram();
    if (!program) throw new Error("Unable to allocate WebGL program");
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || "Unknown program link error");
    }
    return program;
  } catch (error) {
    if (program) gl.deleteProgram(program);
    throw error;
  } finally {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
  }
}

function createTexture(gl, width, height, internalFormat, format, type) {
  const texture = gl.createTexture();
  if (!texture) throw new Error("Unable to allocate WebGL texture");
  try {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, type, null);
    return texture;
  } catch (error) {
    gl.deleteTexture(texture);
    throw error;
  }
}

export class WebGL2DepthMapRenderer {
  constructor(canvas, { gl = null, chunkWidth = 256, chunkHeight = 256, maxCacheBytes = 64 * 1024 * 1024 } = {}) {
    if (!canvas || typeof canvas.getContext !== "function") throw new TypeError("WebGL2DepthMapRenderer requires a canvas");
    if (!Number.isInteger(chunkWidth) || !Number.isInteger(chunkHeight) || chunkWidth < 1 || chunkHeight < 1) {
      throw new RangeError("Chunk texture dimensions must be positive integers");
    }
    if (!Number.isSafeInteger(maxCacheBytes) || maxCacheBytes < 1) {
      throw new RangeError("GPU cache budget must be a positive safe integer");
    }
    this.canvas = canvas;
    this.gl = gl || canvas.getContext("webgl2", { alpha: true, antialias: false, depth: true, premultipliedAlpha: false });
    this.chunkWidth = chunkWidth;
    this.chunkHeight = chunkHeight;
    this.maxCacheBytes = maxCacheBytes;
    this.cacheBytes = 0;
    this.chunks = new Map();
    this.supported = Boolean(this.gl);
    this.lastStats = { drawCalls: 0, chunks: 0, dynamicDrawCalls: 0, transparentDrawCalls: 0 };
    this.disposed = false;
    this.contextLost = false;
    this.lastError = null;
    this.handleContextLost = event => {
      event.preventDefault();
      this.contextLost = true;
      this.supported = false;
      this.lastStats = { drawCalls: 0, chunks: 0, dynamicDrawCalls: 0, transparentDrawCalls: 0 };
    };
    this.handleContextRestored = () => {
      if (this.disposed) return;
      const cachedChunks = [...this.chunks.entries()];
      this.chunks.clear();
      this.cacheBytes = 0;
      try {
        this.initialize();
        this.supported = true;
        this.contextLost = false;
        this.lastError = null;
        for (const [key, entry] of cachedChunks) {
          this.buildChunk(key, {
            vertices: entry.vertices,
            version: entry.version,
            width: entry.width,
            height: entry.height
          });
        }
      } catch (error) {
        this.lastError = error;
        const canReleaseResources = !this.gl.isContextLost?.();
        if (canReleaseResources) {
          this.clearCache();
          if (this.geometryBuffer) this.gl.deleteBuffer(this.geometryBuffer);
          if (this.compositeBuffer) this.gl.deleteBuffer(this.compositeBuffer);
          if (this.geometryProgram) this.gl.deleteProgram(this.geometryProgram);
          if (this.compositeProgram) this.gl.deleteProgram(this.compositeProgram);
          this.geometryBuffer = null;
          this.compositeBuffer = null;
          this.geometryProgram = null;
          this.compositeProgram = null;
        } else {
          this.chunks.clear();
          this.cacheBytes = 0;
        }
        this.contextLost = !canReleaseResources;
        this.supported = false;
      }
    };
    canvas.addEventListener("webglcontextlost", this.handleContextLost);
    canvas.addEventListener("webglcontextrestored", this.handleContextRestored);
    if (this.supported) this.initialize();
  }

  initialize() {
    const gl = this.gl;
    let geometryProgram = null, compositeProgram = null;
    let geometryBuffer = null, compositeBuffer = null;
    try {
      geometryProgram = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
      compositeProgram = createProgram(gl, COMPOSITE_VERTEX_SHADER, COMPOSITE_FRAGMENT_SHADER);
      geometryBuffer = gl.createBuffer();
      compositeBuffer = gl.createBuffer();
      if (!geometryBuffer || !compositeBuffer) throw new Error("Unable to allocate WebGL buffers");
      gl.bindBuffer(gl.ARRAY_BUFFER, compositeBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, 1, 1, 1, 1
      ]), gl.STATIC_DRAW);
      this.geometryProgram = geometryProgram;
      this.compositeProgram = compositeProgram;
      this.geometryBuffer = geometryBuffer;
      this.compositeBuffer = compositeBuffer;
      this.compositeRectLocation = gl.getUniformLocation(compositeProgram, "uRect");
      this.compositeColorLocation = gl.getUniformLocation(compositeProgram, "uColor");
      this.compositeDepthLocation = gl.getUniformLocation(compositeProgram, "uDepth");
    } catch (error) {
      if (geometryBuffer) gl.deleteBuffer(geometryBuffer);
      if (compositeBuffer) gl.deleteBuffer(compositeBuffer);
      if (geometryProgram) gl.deleteProgram(geometryProgram);
      if (compositeProgram) gl.deleteProgram(compositeProgram);
      throw error;
    }
  }

  buildChunk(key, { vertices, version = 0, width = this.chunkWidth, height = this.chunkHeight } = {}) {
    if (this.disposed || !this.supported || this.contextLost || this.gl.isContextLost?.()) return false;
    if (typeof key !== "string" || !key || !Number.isInteger(version) || version < 0 ||
        !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
      throw new TypeError("Chunk key, version and dimensions are invalid");
    }
    const current = this.chunks.get(key);
    if (current?.version === version && current.width === width && current.height === height) {
      this.touchChunk(key, current);
      return false;
    }
    const estimatedBytes = width * height * 8;
    if (!Number.isSafeInteger(estimatedBytes) || estimatedBytes > this.maxCacheBytes) {
      throw new RangeError("Chunk texture exceeds the configured GPU cache budget");
    }
    const data = validateDepthGeometry(vertices);
    const gl = this.gl;
    let framebuffer = null;
    let colorTexture = null;
    let depthTexture = null;
    try {
      framebuffer = gl.createFramebuffer();
      if (!framebuffer) throw new Error("Unable to allocate chunk framebuffer");
      colorTexture = createTexture(gl, width, height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
      depthTexture = createTexture(gl, width, height, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTexture, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTexture, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        throw new Error("Chunk color/depth framebuffer is incomplete");
      }
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.drawGeometry(data);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } catch (error) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (framebuffer) gl.deleteFramebuffer(framebuffer);
      if (colorTexture) gl.deleteTexture(colorTexture);
      if (depthTexture) gl.deleteTexture(depthTexture);
      throw error;
    }
    if (current) {
      this.deleteChunkResources(current);
      this.chunks.delete(key);
      this.cacheBytes -= current.width * current.height * 8;
    }
    while (this.cacheBytes + estimatedBytes > this.maxCacheBytes && this.chunks.size) {
      const oldestKey = this.chunks.keys().next().value;
      const oldest = this.chunks.get(oldestKey);
      this.deleteChunkResources(oldest);
      this.chunks.delete(oldestKey);
      this.cacheBytes -= oldest.width * oldest.height * 8;
    }
    this.chunks.set(key, { framebuffer, colorTexture, depthTexture, width, height, version, vertices: data.slice() });
    this.cacheBytes += estimatedBytes;
    return true;
  }

  drawGeometry(vertices) {
    if (!vertices.length) return 0;
    const gl = this.gl;
    gl.useProgram(this.geometryProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.geometryBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, STRIDE_BYTES, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, STRIDE_BYTES, 2 * Float32Array.BYTES_PER_ELEMENT);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, STRIDE_BYTES, 3 * Float32Array.BYTES_PER_ELEMENT);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / FLOATS_PER_VERTEX);
    return 1;
  }

  render({ chunks = [], dynamicVertices = [], transparentVertices = [], clearColor = [0, 0, 0, 0] } = {}) {
    if (!this.supported || this.contextLost || this.gl.isContextLost?.()) return this.lastStats;
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(...clearColor);
    gl.clearDepth(1);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    let drawCalls = 0, visibleChunks = 0;
    gl.useProgram(this.compositeProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.compositeBuffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 4 * Float32Array.BYTES_PER_ELEMENT, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 4 * Float32Array.BYTES_PER_ELEMENT, 2 * Float32Array.BYTES_PER_ELEMENT);
    gl.uniform1i(this.compositeColorLocation, 0);
    gl.uniform1i(this.compositeDepthLocation, 1);
    for (const item of chunks) {
      const entry = this.chunks.get(item.key);
      if (!entry) continue;
      this.touchChunk(item.key, entry);
      const rect = item.rect || [-1, -1, 2, 2];
      if (!Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isFinite) || rect[2] <= 0 || rect[3] <= 0) {
        throw new TypeError("Chunk screen rect must be [x, y, width, height] in clip space");
      }
      gl.uniform4fv(this.compositeRectLocation, rect);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, entry.colorTexture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, entry.depthTexture);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      drawCalls += 1;
      visibleChunks += 1;
    }
    const dynamic = validateDepthGeometry(dynamicVertices);
    const dynamicDrawCalls = this.drawGeometry(dynamic);
    drawCalls += dynamicDrawCalls;
    const transparent = validateDepthGeometry(transparentVertices);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    let transparentDrawCalls = 0;
    try {
      transparentDrawCalls = this.drawGeometry(transparent);
    } finally {
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    drawCalls += transparentDrawCalls;
    this.lastStats = { drawCalls, chunks: visibleChunks, dynamicDrawCalls, transparentDrawCalls };
    return this.lastStats;
  }

  touchChunk(key, entry) {
    this.chunks.delete(key);
    this.chunks.set(key, entry);
  }

  invalidateChunk(key) {
    const entry = this.chunks.get(key);
    if (!entry) return false;
    this.deleteChunkResources(entry);
    this.chunks.delete(key);
    this.cacheBytes -= entry.width * entry.height * 8;
    return true;
  }

  deleteChunkResources(entry) {
    const gl = this.gl;
    gl.deleteFramebuffer(entry.framebuffer);
    gl.deleteTexture(entry.colorTexture);
    gl.deleteTexture(entry.depthTexture);
  }

  clearCache() {
    for (const entry of this.chunks.values()) this.deleteChunkResources(entry);
    this.chunks.clear();
    this.cacheBytes = 0;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.canvas.removeEventListener("webglcontextrestored", this.handleContextRestored);
    if (this.supported && !this.contextLost && !this.gl.isContextLost?.()) {
      this.clearCache();
      const gl = this.gl;
      if (this.geometryBuffer) gl.deleteBuffer(this.geometryBuffer);
      if (this.compositeBuffer) gl.deleteBuffer(this.compositeBuffer);
      if (this.geometryProgram) gl.deleteProgram(this.geometryProgram);
      if (this.compositeProgram) gl.deleteProgram(this.compositeProgram);
    } else {
      this.chunks.clear();
      this.cacheBytes = 0;
    }
    this.supported = false;
  }

  get chunkCount() {
    return this.chunks.size;
  }

  get cacheUsageBytes() {
    return this.cacheBytes;
  }
}
