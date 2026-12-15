export function setupControls() {
  const input = { x: 0, y: 0, action: false };
  const joy = document.querySelector("#joystick"), stick = document.querySelector("#stick");
  let pointer = null;
  const move = e => {
    if (pointer !== e.pointerId) return;
    const rect = joy.getBoundingClientRect(), cx=rect.left+rect.width/2, cy=rect.top+rect.height/2;
    const dx=e.clientX-cx, dy=e.clientY-cy, len=Math.hypot(dx,dy), max=rect.width*.34, scale=len>max?max/len:1;
    input.x=dx*scale/max; input.y=dy*scale/max;
    stick.style.transform=`translate(${input.x*max}px,${input.y*max}px)`;
  };
  joy.addEventListener("pointerdown",e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);move(e);});
  joy.addEventListener("pointermove",move);
  const release=()=>{pointer=null;input.x=0;input.y=0;stick.style.transform="translate(0,0)";};
  joy.addEventListener("pointerup",release);joy.addEventListener("pointercancel",release);
  const keys=new Set();
  window.addEventListener("keydown",e=>{keys.add(e.key.toLowerCase());if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase()))e.preventDefault();});
  window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
  document.querySelector("#action").addEventListener("pointerdown",e=>{e.preventDefault();input.action=true;});
  document.querySelector("#action").addEventListener("pointerup",()=>input.action=false);
  document.querySelector("#action").addEventListener("pointercancel",()=>input.action=false);
  document.querySelector("#stealth").addEventListener("click",()=>document.dispatchEvent(new Event("toggle-stealth")));
  return { input, keys };
}
