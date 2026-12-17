function surface(w, h) {
  if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export class SpriteCache {
  constructor() {
    this.sprites = new Map();
    this.buildTree();
    this.buildPalm();
    this.buildPine();
    this.buildRock();
    this.buildBoulder();
    this.buildBush();
    this.buildFern();
    this.buildReeds();
    this.buildDriftwood();
    this.buildFlowers();
    this.buildShelter();
    this.buildWorkbench();
    this.buildChest();
    this.buildCampfire();
    this.buildCollector();
    this.buildDryingRack();
    this.buildRaft();
    this.buildPebble();
    this.buildShell();
    this.buildGrassTuft();
    this.buildRoots();
  }

  buildTree() {
    const c = surface(64, 78), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.25)";
    x.beginPath(); x.ellipse(34, 70, 20, 6, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#684a32"; x.fillRect(29, 38, 10, 32);
    x.fillStyle = "#8a6646"; x.fillRect(30, 40, 3, 28);
    x.fillStyle = "#28543d"; x.beginPath(); x.ellipse(32, 29, 23, 29, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#477a4d"; x.beginPath(); x.ellipse(22, 22, 14, 19, -0.25, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#69945a"; x.beginPath(); x.ellipse(39, 17, 10, 14, 0.2, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(190,213,137,.35)"; x.beginPath(); x.ellipse(23, 13, 7, 9, -0.3, 0, Math.PI * 2); x.fill();
    this.sprites.set("tree", c);
  }

  buildPalm() {
    const c = surface(68, 82), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.24)";
    x.beginPath(); x.ellipse(35, 75, 22, 6, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#936b3e"; x.lineWidth = 7;
    x.beginPath(); x.moveTo(34, 73); x.quadraticCurveTo(39, 42, 31, 15); x.stroke();
    x.strokeStyle = "#c49a5d"; x.lineWidth = 2;
    x.beginPath(); x.moveTo(35, 67); x.quadraticCurveTo(39, 42, 32, 18); x.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const ex = 34 + Math.cos(a) * 29, ey = 17 + Math.sin(a) * 16;
      x.strokeStyle = i % 2 ? "#39764b" : "#568d4d"; x.lineWidth = 5;
      x.beginPath(); x.moveTo(32, 18); x.quadraticCurveTo(32 + Math.cos(a) * 13, 4 + Math.sin(a) * 9, ex, ey); x.stroke();
      x.strokeStyle = "#a5bb70"; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(32, 18); x.lineTo(ex, ey); x.stroke();
    }
    this.sprites.set("palm", c);
  }

  buildPine() {
    const c = surface(60, 88), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.24)";
    x.beginPath(); x.ellipse(31, 81, 18, 5.5, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#5c3f2b"; x.fillRect(27, 60, 7, 21);
    x.fillStyle = "#7a5539"; x.fillRect(28, 61, 2.5, 19);
    const tiers = [
      { y: 65, w: 23, h: 24, dark: "#224636", mid: "#315f46", hi: "#4e8058" },
      { y: 50, w: 19, h: 22, dark: "#264e3b", mid: "#376a4d", hi: "#598d5f" },
      { y: 35, w: 14, h: 19, dark: "#2b5640", mid: "#417755", hi: "#689c66" },
      { y: 21, w: 9, h: 16, dark: "#316147", mid: "#4b845c", hi: "#78ac6e" }
    ];
    for (const t of tiers) {
      x.fillStyle = t.dark;
      x.beginPath(); x.moveTo(30, t.y - t.h); x.lineTo(30 + t.w, t.y); x.lineTo(30, t.y + 4); x.lineTo(30 - t.w, t.y); x.closePath(); x.fill();
      x.fillStyle = t.mid;
      x.beginPath(); x.moveTo(30, t.y - t.h); x.lineTo(30, t.y + 4); x.lineTo(30 - t.w, t.y); x.closePath(); x.fill();
      x.fillStyle = t.hi;
      x.beginPath(); x.moveTo(30, t.y - t.h); x.lineTo(30 - 3, t.y - t.h * 0.3); x.lineTo(30 - t.w * 0.68, t.y - 1); x.closePath(); x.fill();
    }
    this.sprites.set("pine", c);
  }

  buildRock() {
    const c = surface(48, 38), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.25)";
    x.beginPath(); x.ellipse(25, 33, 21, 5, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#566368";
    x.beginPath(); x.moveTo(3, 30); x.lineTo(7, 14); x.lineTo(19, 3); x.lineTo(35, 7); x.lineTo(45, 24); x.lineTo(40, 32); x.closePath(); x.fill();
    x.fillStyle = "#a1aaa5";
    x.beginPath(); x.moveTo(7, 14); x.lineTo(19, 3); x.lineTo(25, 14); x.lineTo(15, 24); x.closePath(); x.fill();
    x.fillStyle = "#747f7c";
    x.beginPath(); x.moveTo(25, 14); x.lineTo(35, 7); x.lineTo(45, 24); x.lineTo(32, 27); x.closePath(); x.fill();
    this.sprites.set("rock", c);
  }

  buildBoulder() {
    const c = surface(66, 54), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.28)";
    x.beginPath(); x.ellipse(34, 46, 28, 7.5, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#414a4d";
    x.beginPath(); x.moveTo(5, 42); x.lineTo(10, 20); x.lineTo(26, 6); x.lineTo(46, 9); x.lineTo(60, 29); x.lineTo(54, 44); x.lineTo(20, 46); x.closePath(); x.fill();
    x.fillStyle = "#9ea7a1";
    x.beginPath(); x.moveTo(10, 20); x.lineTo(26, 6); x.lineTo(35, 22); x.lineTo(21, 35); x.lineTo(8, 34); x.closePath(); x.fill();
    x.fillStyle = "#717b77";
    x.beginPath(); x.moveTo(35, 22); x.lineTo(46, 9); x.lineTo(60, 29); x.lineTo(45, 37); x.closePath(); x.fill();
    x.fillStyle = "#b9c2b8";
    x.beginPath(); x.moveTo(15, 15); x.lineTo(26, 6); x.lineTo(38, 12); x.lineTo(27, 17); x.closePath(); x.fill();
    // Mossy lichen cap + rock fissure.
    x.fillStyle = "rgba(95,134,76,.62)";
    x.beginPath(); x.ellipse(22, 16, 7, 3.2, -0.35, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#2b3235"; x.lineWidth = 1.4;
    x.beginPath(); x.moveTo(34, 22); x.lineTo(39, 34); x.lineTo(32, 43); x.stroke();
    this.sprites.set("boulder", c);
  }

  buildBush() {
    const c = surface(52, 36), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.22)";
    x.beginPath(); x.ellipse(27, 31, 23, 4, 0, 0, Math.PI * 2); x.fill();
    for (const [cx, cy, r, col] of [[15, 22, 12, "#315d3d"], [27, 16, 15, "#477b49"], [39, 23, 11, "#376b43"]]) {
      x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    }
    x.fillStyle = "#83a85b"; x.beginPath(); x.arc(22, 10, 5, 0, Math.PI * 2); x.fill();
    this.sprites.set("bush", c);
  }

  buildFern() {
    const c = surface(42, 44), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.2)";
    x.beginPath(); x.ellipse(22, 40, 17, 4, 0, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.95 + i * Math.PI * 0.3, ex = 21 + Math.cos(a) * 18, ey = 34 + Math.sin(a) * 28;
      x.strokeStyle = i % 2 ? "#4d884c" : "#78a95b"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(21, 35); x.quadraticCurveTo(20 + Math.cos(a) * 10, 20 + Math.sin(a) * 14, ex, ey); x.stroke();
    }
    this.sprites.set("fern", c);
  }

  buildReeds() {
    const c = surface(36, 46), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.18)";
    x.beginPath(); x.ellipse(18, 41, 13, 3.5, 0, 0, Math.PI * 2); x.fill();
    const stalks = [[-8, 30, 1], [-4, 34, -0.5], [0, 36, 0.5], [5, 32, 1.5], [9, 27, -1]];
    for (let i = 0; i < stalks.length; i++) {
      const [ox, h, lean] = stalks[i];
      x.strokeStyle = i % 2 ? "#658f48" : "#89ab57";
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(18 + ox * 0.35, 41);
      x.quadraticCurveTo(18 + ox * 0.8, 41 - h * 0.55, 18 + ox + lean, 41 - h);
      x.stroke();
      if (i === 1 || i === 3) {
        x.fillStyle = "#6e4b32";
        x.beginPath();
        x.ellipse(18 + ox + lean * 0.85, 41 - h * 0.82, 2.1, 5.2, 0.08 * ox, 0, Math.PI * 2);
        x.fill();
      }
    }
    this.sprites.set("reeds", c);
  }

  buildDriftwood() {
    const c = surface(56, 26), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.20)";
    x.beginPath(); x.ellipse(29, 20, 22, 4.5, 0.08, 0, Math.PI * 2); x.fill();
    x.lineCap = "round";
    x.strokeStyle = "#8f7b5d"; x.lineWidth = 6.5;
    x.beginPath(); x.moveTo(8, 17); x.quadraticCurveTo(26, 13, 47, 16); x.stroke();
    x.strokeStyle = "#cfc09f"; x.lineWidth = 2.8;
    x.beginPath(); x.moveTo(9, 15.5); x.quadraticCurveTo(26, 11.5, 46, 14.5); x.stroke();
    x.strokeStyle = "#a38d6b"; x.lineWidth = 3.5;
    x.beginPath(); x.moveTo(31, 14); x.lineTo(42, 7); x.stroke();
    this.sprites.set("driftwood", c);
  }

  buildFlowers() {
    const c = surface(30, 24), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.14)";
    x.beginPath(); x.ellipse(15, 20, 11, 3, 0, 0, Math.PI * 2); x.fill();
    for (const [bx, by, h] of [[9, 19, 10], [15, 20, 13], [21, 18, 9]]) {
      x.strokeStyle = "#4d8745"; x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(bx, by); x.lineTo(bx, by - h); x.stroke();
    }
    for (const [fx, fy, col] of [[9, 9, "#f1cf69"], [15, 7, "#eb7f63"], [21, 9, "#fff0c4"], [12, 13, "#eb7f63"]]) {
      x.fillStyle = col;
      x.beginPath(); x.arc(fx, fy, 2.7, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#5c3b20";
      x.beginPath(); x.arc(fx, fy, 0.9, 0, Math.PI * 2); x.fill();
    }
    this.sprites.set("flowers", c);
  }

  buildShelter() {
    const c = surface(112, 92), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.ellipse(56, 83, 47, 9, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#79583f"; x.beginPath(); x.moveTo(9, 43); x.lineTo(55, 12); x.lineTo(103, 43); x.lineTo(96, 51); x.lineTo(55, 25); x.lineTo(16, 53); x.closePath(); x.fill();
    x.fillStyle = "#a58a61"; x.beginPath(); x.moveTo(14, 47); x.lineTo(55, 20); x.lineTo(98, 47); x.lineTo(91, 79); x.lineTo(20, 79); x.closePath(); x.fill();
    x.fillStyle = "#654832"; x.fillRect(45, 48, 21, 32); x.fillStyle = "#d2b17b"; x.fillRect(48, 51, 15, 28);
    x.strokeStyle = "#4a3528"; x.lineWidth = 3; x.strokeRect(45, 48, 21, 32);
    x.fillStyle = "#d9c18e"; x.fillRect(24, 53, 13, 12); x.strokeStyle = "#654832"; x.strokeRect(24, 53, 13, 12);
    this.sprites.set("shelter", c);
  }

  buildWorkbench() {
    const c = surface(64, 48), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.22)"; x.beginPath(); x.ellipse(32, 42, 27, 5, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#765036"; x.fillRect(10, 18, 44, 9); x.fillStyle = "#b18a57"; x.fillRect(12, 14, 40, 8);
    x.fillStyle = "#67462f"; x.fillRect(16, 24, 5, 17); x.fillRect(43, 24, 5, 17);
    x.fillStyle = "#9aa3a0"; x.fillRect(24, 8, 12, 6); x.fillStyle = "#d5d8c8"; x.fillRect(27, 4, 5, 5);
    this.sprites.set("workbench", c);
  }

  buildChest() {
    const c = surface(48, 38), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.22)"; x.beginPath(); x.ellipse(24, 34, 21, 4, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#69452d"; x.fillRect(5, 14, 38, 18); x.fillStyle = "#a97843"; x.fillRect(5, 12, 38, 8);
    x.fillStyle = "#d0a45f"; x.fillRect(8, 15, 32, 3); x.fillStyle = "#d5bd79"; x.fillRect(22, 20, 5, 8);
    x.strokeStyle = "#4a3022"; x.strokeRect(5, 14, 38, 18);
    this.sprites.set("chest", c);
  }

  buildCampfire() {
    const c = surface(52, 42), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.2)"; x.beginPath(); x.ellipse(26, 35, 23, 5, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#765036"; x.lineWidth = 7;
    x.beginPath(); x.moveTo(10, 30); x.lineTo(42, 22); x.moveTo(12, 21); x.lineTo(40, 31); x.stroke();
    x.fillStyle = "#e46b32"; x.beginPath(); x.moveTo(26, 5); x.quadraticCurveTo(43, 22, 26, 30); x.quadraticCurveTo(9, 21, 26, 5); x.fill();
    x.fillStyle = "#ffd36a"; x.beginPath(); x.moveTo(26, 13); x.quadraticCurveTo(34, 24, 26, 27); x.quadraticCurveTo(18, 23, 26, 13); x.fill();
    this.sprites.set("campfire", c);
  }

  buildCollector() {
    const c = surface(62, 66), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.2)"; x.beginPath(); x.ellipse(31, 61, 24, 5, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#76543a"; x.lineWidth = 4;
    x.beginPath(); x.moveTo(14, 58); x.lineTo(18, 28); x.lineTo(44, 28); x.lineTo(48, 58); x.stroke();
    x.fillStyle = "#4b9eaa"; x.beginPath(); x.moveTo(15, 26); x.lineTo(31, 5); x.lineTo(47, 26); x.closePath(); x.fill();
    x.strokeStyle = "#c1d9d3"; x.lineWidth = 2; x.stroke();
    x.fillStyle = "#b7e4e3"; x.fillRect(23, 39, 16, 15);
    this.sprites.set("collector", c);
  }

  buildDryingRack() {
    const c = surface(70, 58), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.2)"; x.beginPath(); x.ellipse(35, 53, 30, 4, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#765036"; x.lineWidth = 4;
    x.beginPath(); x.moveTo(10, 50); x.lineTo(15, 9); x.moveTo(60, 50); x.lineTo(55, 9); x.moveTo(12, 18); x.lineTo(58, 18); x.moveTo(14, 31); x.lineTo(56, 31); x.stroke();
    for (let i = 0; i < 4; i++) {
      x.fillStyle = i % 2 ? "#b78b54" : "#d2a96d"; x.fillRect(18 + i * 9, 10, 7, 7);
      x.fillStyle = "#b85d45"; x.fillRect(18 + i * 9, 23, 7, 6);
    }
    this.sprites.set("drying-rack", c);
  }

  buildRaft() {
    const c = surface(96, 66), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.22)"; x.beginPath(); x.ellipse(48, 56, 44, 8, 0, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 5; i++) {
      x.fillStyle = i % 2 ? "#9b7549" : "#b58b57"; x.fillRect(9 + i * 16, 18, 13, 36);
      x.strokeStyle = "#60452e"; x.strokeRect(9 + i * 16, 18, 13, 36);
    }
    x.fillStyle = "#d8c89c"; x.fillRect(44, 4, 4, 22);
    x.beginPath(); x.moveTo(48, 5); x.lineTo(72, 20); x.lineTo(48, 20); x.closePath(); x.fill();
    this.sprites.set("raft", c);
  }

  buildPebble() {
    const c = surface(24, 16), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.2)"; x.beginPath(); x.ellipse(12, 13, 10, 3, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#8b928d"; x.beginPath(); x.ellipse(11, 9, 8, 5, -0.2, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#c1c5b7"; x.beginPath(); x.ellipse(8, 7, 3, 2, -0.3, 0, Math.PI * 2); x.fill();
    this.sprites.set("pebble", c);
  }

  buildShell() {
    const c = surface(22, 16), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.18)"; x.beginPath(); x.ellipse(11, 13, 9, 2, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#e8d4a7"; x.beginPath(); x.moveTo(3, 11); x.quadraticCurveTo(2, 2, 11, 3); x.quadraticCurveTo(20, 2, 19, 11); x.closePath(); x.fill();
    x.strokeStyle = "#b89a6b"; x.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      x.beginPath(); x.moveTo(11, 11); x.lineTo(3 + i * 4, 4 + Math.abs(2 - i)); x.stroke();
    }
    this.sprites.set("shell", c);
  }

  buildGrassTuft() {
    const c = surface(28, 26), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.16)"; x.beginPath(); x.ellipse(14, 23, 11, 3, 0, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.9 + i * Math.PI * 0.3;
      x.strokeStyle = i % 2 ? "#4c8547" : "#82a957"; x.lineWidth = 2.2;
      x.beginPath(); x.moveTo(14, 22); x.quadraticCurveTo(14 + Math.cos(a) * 5, 12, 14 + Math.cos(a) * 11, 4 + Math.abs(3 - i)); x.stroke();
    }
    this.sprites.set("grass-tuft", c);
  }

  buildRoots() {
    const c = surface(52, 24), x = c.getContext("2d");
    x.fillStyle = "rgba(0,0,0,.16)"; x.beginPath(); x.ellipse(26, 21, 24, 3, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#76533a"; x.lineWidth = 3; x.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      x.beginPath(); x.moveTo(26, 4); x.quadraticCurveTo(15 + i * 7, 12, 4 + i * 14, 19); x.stroke();
    }
    this.sprites.set("root", c);
  }

  get(name) {
    return this.sprites.get(name) ?? null;
  }
}
