function surface(w,h){if(typeof OffscreenCanvas==="function")return new OffscreenCanvas(w,h);const c=document.createElement("canvas");c.width=w;c.height=h;return c}
export class SpriteCache{
 constructor(){this.sprites=new Map();this.buildTree();this.buildRock()}
 buildTree(){const c=surface(48,64),x=c.getContext("2d");x.fillStyle="rgba(0,0,0,.24)";x.beginPath();x.ellipse(27,57,15,5,0,0,Math.PI*2);x.fill();x.fillStyle="#654c37";x.fillRect(22,32,7,25);x.fillStyle="#285a43";x.beginPath();x.ellipse(24,25,16,23,0,0,Math.PI*2);x.fill();x.fillStyle="#477a51";x.beginPath();x.ellipse(17,18,10,14,0,0,Math.PI*2);x.fill();this.sprites.set("tree",c)}
 buildRock(){const c=surface(40,28),x=c.getContext("2d");x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.ellipse(21,23,17,4,0,0,Math.PI*2);x.fill();x.fillStyle="#747e80";x.beginPath();x.moveTo(3,21);x.lineTo(8,8);x.lineTo(20,2);x.lineTo(34,9);x.lineTo(38,21);x.closePath();x.fill();x.fillStyle="#9ca7a5";x.beginPath();x.moveTo(8,9);x.lineTo(20,2);x.lineTo(25,11);x.lineTo(15,17);x.closePath();x.fill();this.sprites.set("rock",c)}
 get(name){return this.sprites.get(name)??null}
}