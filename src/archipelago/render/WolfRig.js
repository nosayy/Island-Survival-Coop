/**
 * WolfRig.js
 * Procedural 2.5D stylized wolf rig for HTML5 Canvas (Vanilla JS).
 * Articulated anatomy, diagonal quadruped gait, layered fur gradients,
 * amber eyes, grounded contact shadow and mobile-friendly silhouette.
 */

const WOLF_GAITS = Object.freeze({
  idle: Object.freeze({ frequency: 2.2, stride: 0, offsets: [0, 0, 0, 0] }),
  walk: Object.freeze({ frequency: 5.4, stride: 0.76, offsets: [0, Math.PI / 2, Math.PI, Math.PI * 1.5] }),
  trot: Object.freeze({ frequency: 8.6, stride: 0.88, offsets: [0, Math.PI, Math.PI, 0] }),
  gallop: Object.freeze({ frequency: 11.2, stride: 1.12, offsets: [0, 2.12, 0.72, 1.42] })
});

export const WolfRig = {
  /**
   * Draw an animated stylized wolf at (x, y) ground anchor.
   * angle: screen-space facing angle in radians (0 = right, PI = left).
   * speed: movement speed (0 = idle, ~1 = walk, >2 = run).
   * time: elapsed animation time in seconds.
   */
  draw(ctx, x, y, opts = {}) {
    const angle = opts.angle ?? 0;
    const speed = Math.max(0, opts.speed ?? 0);
    const time = opts.time ?? 0;
    const scale = opts.scale ?? 1;
    const state = opts.state ?? "PATROL";
    const palette = this._getPalette(opts.coat ?? "grey");

    const normAngle = Math.atan2(Math.sin(angle), Math.cos(angle));
    const facingLeft = Math.abs(normAngle) > Math.PI / 2;
    const verticalBias = Math.sin(normAngle) * 0.25;
    const isMoving = speed > 0.08;
    const isAggressive = state === "CHASE" || state === "ATTACK";
    const isStalking = state === "ALERT";

    // Match the gait to intent as well as velocity: the AI currently keeps a
    // stable movement speed while changing from patrol to pursuit.
    const gait = !isMoving ? "idle" : isAggressive ? "gallop" :
      (isStalking || speed < 1.15) ? "walk" : "trot";
    const profile = WOLF_GAITS[gait];
    const phase = time * profile.frequency;
    const swingBL = Math.sin(phase + profile.offsets[0]) * profile.stride;
    const swingFL = Math.sin(phase + profile.offsets[1]) * profile.stride;
    const swingBR = Math.sin(phase + profile.offsets[2]) * profile.stride;
    const swingFR = Math.sin(phase + profile.offsets[3]) * profile.stride;

    const breathe = isMoving ? 0 : Math.sin(phase) * 0.028;
    const bounce = gait === "gallop"
      ? Math.max(0, Math.sin(phase * 2)) * 4.2
      : gait === "trot"
        ? Math.max(0, Math.sin(phase * 2)) * 1.7
        : gait === "walk" ? Math.abs(Math.sin(phase * 2)) * 0.65 : 0;
    const headBob = isMoving
      ? Math.sin(phase * (gait === "gallop" ? 1.25 : 1.5)) * (gait === "gallop" ? 1.8 : 1.0)
      : Math.sin(phase - 0.5) * 0.8;
    const tailSway = isMoving
      ? Math.sin(phase - 0.9) * (gait === "gallop" ? 0.34 : 0.24)
      : Math.sin(time * 2.1) * 0.14;
    const earTwitch = Math.sin(time * 1.7) > 0.96 ? 0.18 : 0;

    const bodyTilt = isAggressive ? 0.12 + Math.sin(phase) * 0.035 : (isMoving ? 0.018 : 0);
    const headTilt = isAggressive ? 0.2 : headBob * 0.035;
    const bodyStretch = gait === "gallop" ? Math.sin(phase) * 0.055 : 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Grounded contact shadow remains under the paws and tightens in flight.
    const shadowW = 30 - bounce * 0.8;
    const shadowH = 8.5 - bounce * 0.2;
    const shadowGrad = ctx.createRadialGradient(0, 2, 2, 0, 2, shadowW);
    shadowGrad.addColorStop(0, "rgba(18, 24, 30, 0.36)");
    shadowGrad.addColorStop(0.65, "rgba(18, 24, 30, 0.16)");
    shadowGrad.addColorStop(1, "rgba(18, 24, 30, 0)");
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, shadowW, shadowH, 0, 0, Math.PI * 2);
    ctx.fill();

    if (facingLeft) ctx.scale(-1, 1);

    ctx.translate(0, -18 - bounce);
    ctx.rotate(bodyTilt + verticalBias * 0.12);
    ctx.scale(1 + bodyStretch, 1 + breathe - Math.abs(bodyStretch) * 0.25);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Leg order: back-left, front-left, back-right, front-right.
    // Walk is a four-beat sequence, trot uses diagonal pairs, gallop is rotary.
    this._drawBackLeg(ctx, -16, 4, swingBL, palette.farLeg, palette.outline, palette.paw);
    this._drawFrontLeg(ctx, 13, 3, swingFL, palette.farLeg, palette.outline, palette.paw);

    this._drawTail(ctx, -20, -2, tailSway, isAggressive, palette);
    this._drawTorso(ctx, palette);
    this._drawShoulderRuff(ctx, palette);

    this._drawBackLeg(ctx, -13, 5, swingBR, palette.bodyMid, palette.outline, palette.pawLight);
    this._drawFrontLeg(ctx, 16, 4, swingFR, palette.bodyMid, palette.outline, palette.pawLight);

    this._drawHead(ctx, 20, -7 + headBob, headTilt, earTwitch, isAggressive, palette);
    ctx.restore();
  },
  _drawTail(ctx, tx, ty, sway, isAggressive, p) {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate((isAggressive ? -0.35 : 0.48) + sway);
    const grad = ctx.createLinearGradient(0, 0, -26, 6);
    grad.addColorStop(0, p.bodyMid);
    grad.addColorStop(0.55, p.bodyDark);
    grad.addColorStop(1, p.tailTip);
    ctx.fillStyle = grad;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.quadraticCurveTo(-10, -8, -22, -2);
    ctx.quadraticCurveTo(-27, 2, -24, 5);
    ctx.quadraticCurveTo(-15, 10, -8, 6);
    ctx.quadraticCurveTo(-2, 7, 2, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = p.highlight;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.quadraticCurveTo(-11, -5, -18, 0);
    ctx.stroke();
    ctx.restore();
  },

  _drawTorso(ctx, p) {
    const grad = ctx.createLinearGradient(0, -14, 0, 12);
    grad.addColorStop(0, p.bodyDark);
    grad.addColorStop(0.42, p.bodyMid);
    grad.addColorStop(0.78, p.belly);
    grad.addColorStop(1, p.bellyLight);
    ctx.fillStyle = grad;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(15, -10);
    ctx.bezierCurveTo(6, -12, -8, -9, -19, -5);
    ctx.quadraticCurveTo(-23, -1, -20, 5);
    ctx.bezierCurveTo(-10, 6, -2, 4, 5, 9);
    ctx.bezierCurveTo(13, 12, 21, 9, 22, 1);
    ctx.quadraticCurveTo(22, -6, 15, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(28, 34, 42, 0.28)";
    ctx.beginPath();
    ctx.moveTo(12, -9.5);
    ctx.bezierCurveTo(3, -11, -8, -8, -18, -4.5);
    ctx.quadraticCurveTo(-10, -4, 1, -6.5);
    ctx.quadraticCurveTo(8, -7.5, 12, -9.5);
    ctx.fill();

    ctx.strokeStyle = "rgba(245, 240, 230, 0.35)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-12, 4.2);
    ctx.quadraticCurveTo(2, 6.2, 14, 7.8);
    ctx.stroke();
  },

  _drawShoulderRuff(ctx, p) {
    ctx.fillStyle = p.ruff;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(19, -8);
    ctx.lineTo(13, -11);
    ctx.lineTo(9, -6);
    ctx.lineTo(5, -4);
    ctx.lineTo(9, 1);
    ctx.lineTo(6, 5);
    ctx.lineTo(12, 7);
    ctx.lineTo(10, 10);
    ctx.lineTo(18, 9);
    ctx.quadraticCurveTo(23, 3, 21, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = p.highlight;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(11, -1);
    ctx.moveTo(16, -2);
    ctx.lineTo(13, 4);
    ctx.stroke();
  },

  _drawFrontLeg(ctx, lx, ly, swing, color, outline, pawColor) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(swing);
    ctx.fillStyle = color;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(4, -2, 3.5, 5);
    ctx.lineTo(2, 13.5);
    ctx.lineTo(4.2, 15.2);
    ctx.quadraticCurveTo(4.5, 16.8, 1.5, 16.8);
    ctx.lineTo(-2.5, 16.5);
    ctx.lineTo(-2.8, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pawColor;
    ctx.beginPath();
    ctx.ellipse(1.2, 15.8, 3.2, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  _drawBackLeg(ctx, lx, ly, swing, color, outline, pawColor) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(swing * 0.9);
    ctx.fillStyle = color;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.quadraticCurveTo(4.5, -5, 4.5, 2);
    ctx.lineTo(2.5, 7);
    ctx.lineTo(-3.5, 10.5);
    ctx.lineTo(-1.8, 15.2);
    ctx.lineTo(2.5, 15.8);
    ctx.quadraticCurveTo(3.2, 17, 0.5, 17);
    ctx.lineTo(-3.2, 16.6);
    ctx.lineTo(-5.8, 10.2);
    ctx.quadraticCurveTo(-5, 3, -4, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pawColor;
    ctx.beginPath();
    ctx.ellipse(-0.2, 16, 3.1, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  _drawHead(ctx, hx, hy, tilt, earTwitch, isAggressive, p) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(tilt);

    // Far ear behind the skull.
    ctx.save();
    ctx.translate(-2, -6);
    ctx.rotate((isAggressive ? -0.45 : -0.15) - earTwitch);
    ctx.fillStyle = p.farLeg;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-3, 2);
    ctx.lineTo(-1, -8);
    ctx.lineTo(3.5, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const headGrad = ctx.createLinearGradient(-4, -8, 14, 6);
    headGrad.addColorStop(0, p.bodyMid);
    headGrad.addColorStop(0.55, p.bodyDark);
    headGrad.addColorStop(1, p.belly);
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(2, -9, 6, -4);
    ctx.lineTo(15, -1);
    ctx.quadraticCurveTo(16.5, 0.5, 15, 2.2);
    ctx.lineTo(8, 3);
    ctx.lineTo(6, 5);
    ctx.lineTo(-2, 6);
    ctx.lineTo(-4, 3);
    ctx.lineTo(-7, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.bellyLight;
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(13, 0.5);
    ctx.lineTo(8, 3);
    ctx.lineTo(2, 4.5);
    ctx.lineTo(-2, 2.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1b2026";
    ctx.beginPath();
    ctx.ellipse(14.8, -0.1, 2, 1.5, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isAggressive ? "#ff9d2e" : "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(4.2, -2.5);
    ctx.lineTo(7.4, -1.7);
    ctx.lineTo(5.6, -0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#16191e";
    ctx.beginPath();
    ctx.arc(5.8, -1.6, 0.75, 0, Math.PI * 2);
    ctx.fill();

    // Near ear and inner light fur.
    ctx.save();
    ctx.translate(-3.5, -5);
    ctx.rotate((isAggressive ? -0.52 : -0.08) + earTwitch);
    ctx.fillStyle = p.bodyMid;
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-3.5, 2.5);
    ctx.lineTo(-0.5, -8.5);
    ctx.lineTo(4, 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.bellyLight;
    ctx.beginPath();
    ctx.moveTo(-1.2, 1.2);
    ctx.lineTo(-0.2, -4.8);
    ctx.lineTo(2.1, 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  },

  _getPalette(coat) {
    if (coat === "dark") {
      return {
        outline: "#14181f", bodyDark: "#262d36", bodyMid: "#3a434f",
        farLeg: "#212730", ruff: "#4b5563", belly: "#6d7785",
        bellyLight: "#9aa3b0", paw: "#1d2229", pawLight: "#2c333d",
        tailTip: "#161a20", highlight: "rgba(200, 212, 228, 0.22)"
      };
    }
    if (coat === "snow") {
      return {
        outline: "#2b3440", bodyDark: "#9fb0c2", bodyMid: "#cbd6e2",
        farLeg: "#8fa0b3", ruff: "#e3eaf2", belly: "#edf2f7",
        bellyLight: "#f8fafc", paw: "#768699", pawLight: "#9aa8b8",
        tailTip: "#6e7e91", highlight: "rgba(255, 255, 255, 0.5)"
      };
    }
    return {
      outline: "#1f262e", bodyDark: "#4f575e", bodyMid: "#727b82",
      farLeg: "#495057", ruff: "#8e969c", belly: "#c5c9c2",
      bellyLight: "#e3e4dc", paw: "#3b4248", pawLight: "#5a6268",
      tailTip: "#2a3036", highlight: "rgba(240, 242, 238, 0.28)"
    };
  }
};
