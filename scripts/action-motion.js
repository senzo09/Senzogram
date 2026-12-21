(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const animateAction=button=>{
 if(reduced.matches||!button.isConnected||button.disabled||button.closest('#nav')&&!button.matches('.plus'))return;
 if(button.matches('.like-action,.save-action'))return;
 const key=button.matches('.post-gallery-nav button,.full-photo-prev,.full-photo-next')?'gallery':button.matches('.chat-menu button,.settings-stack-back')?'menu':button.matches('.cta,.flat,.pill')?'primary':'tap';
 const frames={gallery:[{transform:'scale(.92)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],menu:[{transform:'translateX(2px)'},{transform:'translateX(0)'}],primary:[{transform:'scale(.975)'},{transform:'scale(1.015)'},{transform:'scale(1)'}],tap:[{transform:'scale(.94)'},{transform:'scale(1.025)'},{transform:'scale(1)'}]};
 const duration=key==='menu'?150:210;
 try{button.animate(frames[key],{duration,easing:'cubic-bezier(.2,.75,.25,1)'})}catch{}
};
document.addEventListener('click',event=>{const button=event.target instanceof Element?event.target.closest('button'):null;if(button)animateAction(button)},true);
document.addEventListener('change',event=>{
 const control=event.target;if(!(control instanceof HTMLInputElement)||!control.closest('#phone')||reduced.matches)return;
 if(control.type==='checkbox'||control.type==='radio'){const visual=control.closest('label,button')||control.parentElement;visual?.animate?.([{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:180,easing:'ease-out'})}
},true);
const systemTheme=matchMedia('(prefers-color-scheme: light)'),syncSystemTheme=()=>{if(S.theme==='auto')setTheme('auto')};
if(systemTheme.addEventListener)systemTheme.addEventListener('change',syncSystemTheme);else systemTheme.addListener?.(syncSystemTheme);
})();
