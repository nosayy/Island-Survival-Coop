import { createIsland, isLand } from "./world/islandGen.js";
import { createPlayer, updateNeeds } from "./entities/player.js";
import { render } from "./engine/renderer.js";
import { setupControls } from "./ui/mobileControls.js";
import { createInventory, addItem, weightOf, ITEM_DATA } from "./systems/inventory.js";
import { craft } from "./systems/crafting.js";
import { saveGame, loadGame } from "./systems/save.js";

const canvas=document.querySelector("#world"),ctx=canvas.getContext("2d",{alpha:false});
const saved=loadGame();
const island=createIsland(saved?.seed ?? 1847);
const state={island,player:saved?.player ?? createPlayer(),inventory:saved?.inventory ?? createInventory(),collected:new Set(saved?.collected ?? []),worldTime:0};
const controls=setupControls();
let last=performance.now(),toastTimer=0,actionLatch=false;
const toast=msg=>{const el=document.querySelector("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1500);};
const nearResource=()=>state.island.resources.filter(r=>!state.collected.has(r.id)).map(r=>({...r,d:Math.hypot(r.x-state.player.x,r.y-state.player.y)})).filter(r=>r.d<1.55).sort((a,b)=>a.d-b.d)[0];
function interact(){
  const r=nearResource();
  if(!r){toast("V blízkosti nie je nič na zber.");return;}
  if(!addItem(state.inventory,r.type)){toast("Inventár je plný.");return;}
  state.collected.add(r.id);toast(`Získal si: ${ITEM_DATA[r.type].name}`);updateInventoryUI();
}
function updateInventoryUI(){
  const inv=state.inventory;
  document.querySelector("#inventory").innerHTML=Object.entries(ITEM_DATA).filter(([id])=>inv[id]>0).map(([id,item])=>`<div class="inventory-item"><span>${item.name}</span><b>${inv[id]}</b></div>`).join("") || "<small>Zatiaľ prázdny inventár</small>";
  document.querySelector("#weight").textContent=`${weightOf(inv).toFixed(1)} / ${inv.capacity} kg`;
}
function updateNeedsUI(){
  for(const key of ["health","hunger","thirst","temperature"])document.getElementById(key).value=state.player[key];
}
document.querySelectorAll("[data-recipe]").forEach(button=>button.addEventListener("click",()=>{
  const result=craft(state.inventory,button.dataset.recipe);
  if(result.ok)toast(`Vyrobené: ${ITEM_DATA[result.item].name}`);else toast(result.reason);
  updateInventoryUI();
}));
document.querySelector("#save-button").addEventListener("click",()=>{saveGame(state);toast("Hra uložená v tomto zariadení.");});
document.addEventListener("toggle-stealth",()=>{state.player.stealth=!state.player.stealth;document.querySelector("#stealth").classList.toggle("selected",state.player.stealth);toast(state.player.stealth?"Plíženie zapnuté":"Plíženie vypnuté");});
document.querySelectorAll(".slot").forEach(el=>el.addEventListener("click",()=>{document.querySelectorAll(".slot").forEach(s=>s.classList.remove("active"));el.classList.add("active");}));
function frame(now){
  const dt=Math.min((now-last)/1000,.05);last=now;state.worldTime+=dt;
  const {input,keys}=controls;
  let x=input.x+(keys.has("a")||keys.has("arrowleft")?-1:0)+(keys.has("d")||keys.has("arrowright")?1:0);
  let y=input.y+(keys.has("w")||keys.has("arrowup")?-1:0)+(keys.has("s")||keys.has("arrowdown")?1:0);
  const len=Math.hypot(x,y);if(len>1){x/=len;y/=len;}
  const speed=state.player.speed*(state.player.stealth?.48:1);
  const nx=state.player.x+x*speed*dt,ny=state.player.y+y*speed*dt;
  if(isLand(state.island,nx,ny)){state.player.x=nx;state.player.y=ny;}
  if(len>.05)state.player.facing={x,y};
  updateNeeds(state.player,dt);
  if(input.action&&!actionLatch){interact();actionLatch=true;}if(!input.action)actionLatch=false;
  render(ctx,canvas,state);
  const mins=Math.floor((state.worldTime%1200)/60),hour=8+Math.floor(state.worldTime/60)%24;
  document.querySelector("#daytime").textContent=`DEŇ 1 · ${String(hour%24).padStart(2,"0")}:${String(mins).padStart(2,"0")}`;
  updateInventoryUI();
  requestAnimationFrame(frame);
}
if(saved)toast("Pokračuješ v uloženej hre.");else toast("Vitaj na ostrove. Zbieraj suroviny.");
updateInventoryUI();updateNeedsUI();requestAnimationFrame(frame);
