/**
 * DeerRig.js
 * Procedural 2.5D stylized deer (stag / doe) rig for HTML5 Canvas (Vanilla JS).
 * Matches WolfRig.js API and visual style.
 */
export const DeerRig = {
  draw(ctx, x, y, opts = {}) {
    const angle = opts.angle ?? 0;
    const speed = opts.speed ?? 0;
    const time = opts.time ?? 0;
    const scale = opts.scale ?? 1;
    const state = opts.state ?? "PATROL";
    const coat = opts.coat ?? "stag";
    const hasAntlers = opts.antlers ?? (coat !== "doe");
    const palette = this._getPalette(coat);

    const normAngle = Math.atan2(Math.sin(angle), Math.cos(angle));
    const facingLeft = Math.abs(normAngle) > Math.PI / 2;
    const verticalBias = Math.sin(normAngle) * 0.22;

    const isJumping = state === "JUMP";
    const isBound = state === "BOUND";
    const isFlee = isBound || state === "FLEE";
    const isMoving = speed > 0.08;
    const moveFactor = Math.min(speed / 1.9, 1.5);
    const gait = isJumping ? "jump" : isFlee || speed >= 2.05 ? "gallop" : speed >= 1.0 ? "trot" : isMoving ? "walk" : "idle";
    const freq = gait === "gallop" ? 9.2 + moveFactor * 3.2
      : gait === "trot" ? 7.0 + moveFactor * 2.2
      : gait === "walk" ? 4.4 + moveFactor * 1.8 : 1.9;
    const phase = time * freq;

    // A real rotary-gallop rhythm: hind feet gather and drive first,
    // followed by the forelegs, with a short suspension between contacts.
    const jumpProgress = isJumping ? ((time % 1.05) / 1.05) : 0;
    const jumpLift = isJumping
      ? Math.sin(Math.max(0, Math.min(1, (jumpProgress - 0.12) / 0.72)) * Math.PI) * 13
      : 0;
    const boundLift = gait === "gallop"
      ? Math.pow(Math.max(0, Math.sin(phase - 0.55)), 1.55) * (isFlee ? 8.5 : 4.5)
      : 0;
    const crouch = isJumping && jumpProgress < 0.18
      ? Math.sin((jumpProgress / 0.18) * Math.PI) * 0.16 : 0;
    const landing = isJumping && jumpProgress > 0.78
      ? Math.sin(((jumpProgress - 0.78) / 0.22) * Math.PI) : 0;
    const airborne = jumpLift + boundLift;

    const breathe = isMoving || isJumping ? 0 : Math.sin(phase) * 0.022;
    const bounce = gait === "gallop"
      ? Math.abs(Math.sin(phase)) * (3.0 * Math.min(moveFactor, 1.25))
      : gait === "trot" ? Math.abs(Math.sin(phase)) * 2.0
      : gait === "walk" ? Math.abs(Math.sin(phase)) * 0.8 : 0;
    const headBob = gait === "gallop" ? Math.sin(phase * 1.4) * 1.0
      : isMoving ? Math.sin(phase * 2) * 1.25
      : Math.sin(phase - 0.4) * 0.9;
    const tailFlick = isFlee ? -0.32 + Math.sin(time * 3.2) * 0.12
      : Math.sin(time * 2.8) > 0.92 ? 0.35 : Math.sin(time * 1.9) * 0.1;
    const earTwitch = Math.sin(time * 1.5) > 0.95 ? 0.2 : 0;

    const isAlert = state === "ALERT";
    const isGrazing = state === "GRAZE" && !isMoving && !isJumping;
    const neckAngle = isGrazing ? 0.72 : (isAlert ? -0.18 : (isFlee ? -0.16 : 0));
    const bodyTilt = isJumping
      ? (jumpProgress < 0.22 ? -0.14 : jumpProgress > 0.78 ? 0.08 : -0.035)
      : isFlee ? -0.075 : gait === "gallop" ? -0.045 : gait === "trot" ? -0.025 : 0;

    let swingFL = 0, swingFR = 0, swingBL = 0, swingBR = 0;
    if (isJumping) {
      const tuck = jumpProgress >= 0.18 && jumpProgress <= 0.78;
      swingFL = tuck ? -0.78 : 0.48 + landing * 0.22 - crouch * 0.4;
      swingFR = tuck ? -0.62 : 0.35 + landing * 0.2 - crouch * 0.35;
      swingBL = tuck ? 0.78 : -0.52 - crouch * 0.5;
      swingBR = tuck ? 0.62 : -0.42 - crouch * 0.45;
    } else if (gait === "gallop") {
      swingBL = Math.sin(phase) * 0.78;
      swingBR = Math.sin(phase + 0.34) * 0.74;
      swingFL = Math.sin(phase + 1.12) * 0.72;
      swingFR = Math.sin(phase + 1.48) * 0.68;
    } else if (gait === "trot") {
      swingFL = Math.sin(phase) * 0.48;
      swingBR = Math.sin(phase + Math.PI) * 0.44;
      swingFR = Math.sin(phase + Math.PI) * 0.48;
      swingBL = Math.sin(phase) * 0.44;
    } else if (gait === "walk") {
      swingFL = Math.sin(phase) * 0.34;
      swingBR = Math.sin(phase + Math.PI) * 0.3;
      swingFR = Math.sin(phase + Math.PI) * 0.34;
      swingBL = Math.sin(phase) * 0.3;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const shadowW = 28 - bounce * 0.9 - airborne * 0.55;
    const shadowH = Math.max(3.2, 8 - bounce * 0.2 - airborne * 0.2);
    const shadowGrad = ctx.createRadialGradient(0, 2, 2, 0, 2, shadowW);
    shadowGrad.addColorStop(0, "rgba(18, 24, 20, 0.34)");
    shadowGrad.addColorStop(0.65, "rgba(18, 24, 20, 0.14)");
    shadowGrad.addColorStop(1, "rgba(18, 24, 20, 0)");
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, shadowW, shadowH, 0, 0, Math.PI * 2);
    ctx.fill();

    if (facingLeft) ctx.scale(-1, 1);

    ctx.translate(0, -24 - bounce - airborne);
    ctx.rotate(bodyTilt + verticalBias * 0.1);
    const bodyStretch = gait === "gallop" ? Math.sin(phase - 0.4) * 0.045 : 0;
    ctx.scale(1 + bodyStretch, 1 + breathe - bodyStretch * 0.35);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Far-side legs are drawn first to preserve the rig's depth layering.
    this._drawBackLeg(ctx, -14, 5, swingBL, palette.farLeg, palette.outline, palette.hoof);
    this._drawFrontLeg(ctx, 11, 4, swingFL, palette.farLeg, palette.outline, palette.hoof);
    this._drawTail(ctx, -19, -2, tailFlick, isAlert || isFlee, palette);
    this._drawTorso(ctx, palette);
    this._drawBackLeg(ctx, -11, 6, swingBR, palette.bodyMid, palette.outline, palette.hoof);
    this._drawFrontLeg(ctx, 14, 5, swingFR, palette.bodyMid, palette.outline, palette.hoof);
    this._drawNeckAndHead(ctx, 14, -5, neckAngle, headBob, earTwitch, hasAntlers, palette);

    ctx.restore();
  },

  _drawTail(ctx, tx, ty, flick, isRaised, p) {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate((isRaised ? -0.9 : 0.35) + flick);
    ctx.fillStyle = p.bodyDark;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, -1.5);
    ctx.quadraticCurveTo(-5, -3.5, -8, 0.5);
    ctx.quadraticCurveTo(-5.5, 4.5, 1, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.bellyLight;
    ctx.beginPath();
    ctx.moveTo(0, 0.2);
    ctx.quadraticCurveTo(-4, 0.5, -6.2, 1.5);
    ctx.quadraticCurveTo(-3.5, 3.2, 0.5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  _drawTorso(ctx, p) {
    const grad = ctx.createLinearGradient(0, -12, 0, 11);
    grad.addColorStop(0, p.bodyDark);
    grad.addColorStop(0.5, p.bodyMid);
    grad.addColorStop(0.84, p.belly);
    grad.addColorStop(1, p.bellyLight);
    ctx.fillStyle = grad;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(12, -9);
    ctx.bezierCurveTo(4, -10.5, -7, -9.5, -17, -6.5);
    ctx.quadraticCurveTo(-21.5, -2.5, -19.5, 4);
    ctx.bezierCurveTo(-11, 5.5, -2, 6, 7, 8.5);
    ctx.bezierCurveTo(15, 10, 20.5, 6, 19.5, -1.5);
    ctx.quadraticCurveTo(18, -7, 12, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.bellyLight;
    ctx.beginPath();
    ctx.ellipse(-18.2, 0.5, 2.2, 4.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.highlight;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(10, -7.8);
    ctx.bezierCurveTo(2, -9.2, -7, -8.2, -15, -5.5);
    ctx.stroke();
  },

  _drawFrontLeg(ctx, lx, ly, swing, color, outline, hoofColor) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(swing);
    ctx.fillStyle = color;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-3.2, -2);
    ctx.quadraticCurveTo(3.2, -2, 2.6, 5);
    ctx.lineTo(1.2, 16.5);
    ctx.lineTo(2.4, 21.5);
    ctx.lineTo(-1.8, 21.5);
    ctx.lineTo(-2.1, 16);
    ctx.lineTo(-2.6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hoofColor;
    ctx.beginPath();
    ctx.moveTo(-1.8, 19.8);
    ctx.lineTo(2.2, 19.8);
    ctx.lineTo(3.1, 22.2);
    ctx.lineTo(-1.6, 22.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  _drawBackLeg(ctx, lx, ly, swing, color, outline, hoofColor) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(swing * 0.9);
    ctx.fillStyle = color;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-3.8, -5);
    ctx.quadraticCurveTo(4.2, -5.5, 4.0, 2);
    ctx.lineTo(2.2, 8);
    ctx.lineTo(-3.6, 12.2);
    ctx.lineTo(-1.2, 19.8);
    ctx.lineTo(2.0, 20);
    ctx.lineTo(2.6, 21.8);
    ctx.lineTo(-2.1, 21.8);
    ctx.lineTo(-4.8, 11.8);
    ctx.quadraticCurveTo(-4.5, 4, -3.8, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hoofColor;
    ctx.beginPath();
    ctx.moveTo(-1.8, 19.8);
    ctx.lineTo(2.0, 19.8);
    ctx.lineTo(2.9, 22.2);
    ctx.lineTo(-2.0, 22.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  _drawNeckAndHead(ctx, nx, ny, neckAngle, headBob, earTwitch, hasAntlers, p) {
    ctx.save();
    ctx.translate(nx, ny);
    ctx.rotate(neckAngle);
    const neckGrad = ctx.createLinearGradient(-4, -14, 8, 6);
    neckGrad.addColorStop(0, p.bodyDark);
    neckGrad.addColorStop(0.55, p.bodyMid);
    neckGrad.addColorStop(1, p.belly);
    ctx.fillStyle = neckGrad;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.quadraticCurveTo(1, -6, 3, -15);
    ctx.lineTo(10, -14);
    ctx.quadraticCurveTo(10, -4, 6, 8);
    ctx.quadraticCurveTo(1, 10, -4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.bellyLight;
    ctx.beginPath();
    ctx.moveTo(4.5, -12);
    ctx.quadraticCurveTo(8.5, -5, 6, 4);
    ctx.quadraticCurveTo(3.5, 4.5, 3.5, -3);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(7, -14.5 + headBob * 0.5);
    ctx.rotate(-neckAngle * 0.45);

    ctx.save();
    ctx.translate(-2.5, -3.5);
    ctx.rotate(-0.35 - earTwitch);
    ctx.fillStyle = p.farLeg;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-2, 1.5);
    ctx.quadraticCurveTo(-5, -6, -1.5, -8.5);
    ctx.quadraticCurveTo(2, -5.5, 2.5, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (hasAntlers) this._drawAntlers(ctx, -1, -5, p);

    const headGrad = ctx.createLinearGradient(-4, -5, 14, 5);
    headGrad.addColorStop(0, p.bodyMid);
    headGrad.addColorStop(0.65, p.bodyDark);
    headGrad.addColorStop(1, p.belly);
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-5, -3);
    ctx.quadraticCurveTo(1, -7, 5, -3.5);
    ctx.lineTo(13.5, -0.5);
    ctx.quadraticCurveTo(15, 1.2, 13.5, 3);
    ctx.lineTo(6.5, 3.5);
    ctx.quadraticCurveTo(0, 4.5, -4.5, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1d1c1b";
    ctx.beginPath();
    ctx.ellipse(13.5, 0.7, 1.8, 1.4, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#191716";
    ctx.beginPath();
    ctx.ellipse(4.8, -1.3, 1.5, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.beginPath();
    ctx.arc(5.3, -1.7, 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(-3.5, -2.5);
    ctx.rotate(-0.2 + earTwitch);
    ctx.fillStyle = p.bodyMid;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-2, 2);
    ctx.quadraticCurveTo(-5.8, -6.2, -1.8, -9.2);
    ctx.quadraticCurveTo(2.4, -5.8, 2.8, 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.bellyLight;
    ctx.beginPath();
    ctx.moveTo(-0.8, 0.8);
    ctx.quadraticCurveTo(-2.8, -4.5, -1.2, -6.5);
    ctx.quadraticCurveTo(0.8, -4, 1.2, 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
    ctx.restore();
  },

  _drawAntlers(ctx, ax, ay, p) {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.strokeStyle = p.antler;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(-0.5, 0);
    ctx.quadraticCurveTo(-3, -7, -6.5, -13);
    ctx.moveTo(-2.2, -5);
    ctx.lineTo(1.8, -9.5);
    ctx.moveTo(-4.4, -9.5);
    ctx.lineTo(-1.2, -15);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0.5, 0.5);
    ctx.quadraticCurveTo(-1.2, -8, -3.5, -15.5);
    ctx.moveTo(0, -3.5);
    ctx.lineTo(4.2, -7.2);
    ctx.moveTo(-1.2, -8.5);
    ctx.lineTo(3.2, -12.8);
    ctx.moveTo(-2.5, -12.5);
    ctx.lineTo(-6.8, -16.2);
    ctx.stroke();
    ctx.restore();
  },

  _getPalette(coat) {
    if (coat === "white") {
      return {
        outline: "#363b42",
        bodyDark: "#cfd6dc",
        bodyMid: "#e6eaee",
        farLeg: "#bcc5ce",
        belly: "#f3f5f7",
        bellyLight: "#ffffff",
        hoof: "#4b5057",
        antler: "#b8a992",
        highlight: "rgba(255, 255, 255, 0.65)"
      };
    }
    return {
      outline: "#2b2019",
      bodyDark: "#6e472b",
      bodyMid: "#96633d",
      farLeg: "#613e25",
      belly: "#c9a37b",
      bellyLight: "#ebe0cf",
      hoof: "#261e1a",
      antler: "#d4c3a3",
      highlight: "rgba(245, 224, 198, 0.35)"
    };
  }
};
