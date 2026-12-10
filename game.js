const state={resources:{stone:12450,copper:380,iron:72,soul:3},depth:8,clickPower:1,powerLevel:0,autoLevel:0,autoTicks:0,selected:5,blocks:[],hp:50,maxHp:50,ore:"stone"};
const $=id=>document.getElementById(id),fmt=n=>Math.floor(n).toLocaleString("fr-FR");
const types=[
{id:"stone",name:"Roche",icon:"assets/minerals/stone.svg",hp:50},
{id:"copper",name:"Cuivre",icon:"assets/minerals/copper.svg",hp:70},
{id:"iron",name:"Fer",icon:"assets/minerals/iron.svg",hp:100},
{id:"soul",name:"Cristal d'âme",icon:"assets/minerals/soul.svg",hp:140}
];
const icon=(src,cls="ore-art")=>'<img class="'+cls+'" src="'+src+'" alt="">';
function save(){localStorage.setItem("mini-miner-save",JSON.stringify(state))}
function load(){try{const s=JSON.parse(localStorage.getItem("mini-miner-save"));if(s&&s.resources)Object.assign(state,s)}catch(e){}}
function makeBlocks(){if(!state.blocks.length)state.blocks=Array.from({length:16},(_,i)=>types[(i*7+Math.floor(i/3))%types.length].id)}
function render(){
 for(const k of Object.keys(state.resources))$(k).textContent=fmt(state.resources[k]);
 $("depth").textContent=String(state.depth).padStart(2,"0");
 $("next-depth").textContent=Math.ceil((state.depth+1)/10)*10;
 $("power-bonus").textContent="+"+(state.powerLevel*2)+"%";
 $("upgrade-cost").textContent=fmt(200+state.powerLevel*125);
 $("auto-level").textContent=state.autoLevel;
 $("hp-fill").style.width=(100*state.hp/state.maxHp)+"%";
 $("hp-text").textContent=fmt(state.hp)+" / "+fmt(state.maxHp);
 const t=types.find(x=>x.id===state.ore)||types[0];
 $("selected-name").textContent=t.name;
 $("selected-icon").innerHTML=icon(t.icon,"selected-ore-art");
 document.querySelectorAll(".ore-tile").forEach((el,i)=>el.classList.toggle("selected",i===state.selected));
}
function drawGrid(){
 const grid=$("mine-grid");grid.innerHTML="";
 state.blocks.forEach((id,i)=>{
  const t=types.find(x=>x.id===id)||types[0],b=document.createElement("button");
  b.className="ore-tile"+(i===state.selected?" selected":"");b.type="button";
  b.innerHTML=icon(t.icon);b.setAttribute("aria-label",t.name);
  b.addEventListener("click",()=>selectBlock(i));grid.appendChild(b);
 });
}
function selectBlock(i){state.selected=i;state.ore=state.blocks[i];const t=types.find(x=>x.id===state.ore);state.maxHp=t.hp;state.hp=t.hp;render()}
function mine(){
 state.hp-=state.clickPower*(1+state.powerLevel*.02);
 if(state.hp<=0){
  const t=types.find(x=>x.id===state.ore),qty=t.id==="stone"?3:t.id==="copper"?2:1;
  state.resources[t.id]+=qty;state.depth++;
  state.blocks[state.selected]=types[Math.floor(Math.random()*types.length)].id;
  state.ore=state.blocks[state.selected];
  const next=types.find(x=>x.id===state.ore);state.maxHp=next.hp;state.hp=next.hp;drawGrid();
 }
 render();save();
}
function buyPower(){const cost=200+state.powerLevel*125;if(state.resources.stone<cost)return;state.resources.stone-=cost;state.powerLevel++;state.clickPower++;render();save()}
function buyAuto(){const cost=100+state.autoLevel*75;if(state.resources.copper<cost)return;state.resources.copper-=cost;state.autoLevel++;render();save()}
function tick(){if(state.autoLevel){state.autoTicks++;if(state.autoTicks>=5){state.resources.copper+=state.autoLevel;state.autoTicks=0;render();save()}}}
$("mine-button").addEventListener("click",mine);
$("power-buy").addEventListener("click",buyPower);
$("auto-buy").addEventListener("click",buyAuto);
$("settings").addEventListener("click",()=>alert("Les options arriveront dans une prochaine étape."));
load();makeBlocks();state.ore=state.blocks[state.selected]||"stone";
const initial=types.find(x=>x.id===state.ore)||types[0];state.maxHp=initial.hp;state.hp=Math.min(state.hp||initial.hp,state.maxHp);
drawGrid();render();setInterval(tick,1000);