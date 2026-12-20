(()=>{
const navigation=document.querySelector('#nav'),indicator=document.querySelector('#ind');
if(!navigation||!indicator)return;
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
const spring=(x,k,c)=>({x,t:x,v:0,k,c});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const items=[...navigation.querySelectorAll('button:not(.plus)')].map((button,index)=>{
const label=button.querySelector('.nav-label'),icon=button.querySelector('svg');
label.style.width='auto';
const full=label.scrollWidth+14;
label.style.width='0px';
return{button,label,icon,index,full,shift:0,width:spring(0,300,26),pop:spring(1,520,14)};
});
const x=spring(8,520,36),width=spring(0,520,36);
const originalNav=nav;
let current=-1,frame=0,lastTime=0;
function selectActive(){
const active=items.findIndex(item=>item.button.classList.contains('s'));
if(active===current)return;
current=active;
items.forEach((item,index)=>{
item.width.t=index===active?item.full:0;
if(index===active){item.pop.x=.72;item.pop.v=6}
});
indicator.style.opacity=active<0?'0':'1';
}
nav=function(...args){const result=originalNav(...args);selectActive();return result};
function step(state,dt){
state.v+=(-state.k*(state.x-state.t)-state.c*state.v)*dt;
state.x+=state.v*dt;
if(Math.abs(state.x-state.t)<.015&&Math.abs(state.v)<.03){state.x=state.t;state.v=0}
}
function render(){
const gap=parseFloat(getComputedStyle(navigation).columnGap)||0;
const sideWidth=Math.max(0,(navigation.clientWidth-16-48-gap*4)/2);
const activeWidth=current>=0?Math.max(0,items[current].width.x):0;
const activeSlot=Math.min(36+activeWidth,Math.max(36,sideWidth-32+gap));
const leftSlots=[sideWidth/2,sideWidth/2],rightSlots=[sideWidth/2,sideWidth/2];
if(current===0){leftSlots[0]=activeSlot;leftSlots[1]=sideWidth-activeSlot}
if(current===1){leftSlots[0]=sideWidth-activeSlot;leftSlots[1]=activeSlot}
if(current===2){rightSlots[0]=activeSlot;rightSlots[1]=sideWidth-activeSlot}
if(current===3){rightSlots[0]=sideWidth-activeSlot;rightSlots[1]=activeSlot}
navigation.style.gridTemplateColumns=`${leftSlots[0]}px ${leftSlots[1]}px 48px ${rightSlots[0]}px ${rightSlots[1]}px`;
items.forEach(item=>{
const labelWidth=Math.max(0,item.width.x);
item.label.style.width=`${labelWidth.toFixed(2)}px`;
item.label.style.paddingLeft=`${(limit(labelWidth/item.full,0,1)*4).toFixed(2)}px`;
item.label.style.opacity=limit(labelWidth/item.full*1.4-.4,0,1).toFixed(3);
item.button.style.width=`${item.index===current?activeSlot:36}px`;
item.button.style.transform='none';
item.icon.style.transform=`scale(${item.pop.x.toFixed(4)})`;
if(item.index===current){x.t=item.button.offsetLeft;width.t=item.button.offsetWidth}
});
indicator.style.transform=`translateX(${(x.x-8).toFixed(2)}px)`;
indicator.style.width=`${Math.max(0,width.x).toFixed(2)}px`;
}
function animate(now){
frame=0;
const dt=Math.min((now-lastTime)/1000,1/30)/4;
lastTime=now;
for(let substep=0;substep<4;substep++)for(const item of items){step(item.width,dt);step(item.pop,dt)}
step(x,dt);step(width,dt);
render();
if(items.some(item=>item.width.v||item.width.x!==item.width.t||item.pop.v||item.pop.x!==item.pop.t)||x.v||x.x!==x.t||width.v||width.x!==width.t)frame=requestAnimationFrame(animate);
}
function schedule(){
if(reducedMotion){
items.forEach(item=>{item.width.x=item.width.t;item.width.v=0;item.pop.x=item.pop.t;item.pop.v=0});
render();
x.x=x.t;width.x=width.t;
render();
return;
}
if(!frame){lastTime=performance.now();frame=requestAnimationFrame(animate)}
}
const originalSelect=selectActive;
selectActive=()=>{originalSelect();schedule()};
if(items.some(item=>item.button.classList.contains('s'))){
selectActive();
const active=items.find(item=>item.button.classList.contains('s'));
if(active){active.width.x=active.width.t;active.pop.x=1}
render();
x.x=x.t;
width.x=width.t;
render();
}
new ResizeObserver(schedule).observe(navigation);
})();
