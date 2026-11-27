export function joystickDirections(x,y,deadzone=.25){
 if(!Number.isFinite(x)||!Number.isFinite(y)||Math.hypot(x,y)<deadzone)return [];
 const sector=(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8;
 return [['right'],['right','down'],['down'],['down','left'],['left'],['left','up'],['up'],['up','right']][sector];
}
export function padPreferences(value={}){const clamp=(v,min,max,fallback)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;return {scale:clamp(value?.scale,.8,1.15,1),opacity:clamp(value?.opacity,.35,1,1),layout:value?.layout==='dpad'?'dpad':'joystick'};}
export function directionTarget(rect, candidates, dx, dy) {
 if(!rect)return candidates[0]?.id;
 let best,score=Infinity;
 for(const {id,rect:r} of candidates){const x=r.x+r.width/2-rect.x-rect.width/2,y=r.y+r.height/2-rect.y-rect.height/2,f=x*dx+y*dy,s=Math.abs(x*dy-y*dx);if(f>2&&f+s*3<score){best=id;score=f+s*3}}
 return best;
}
export function padAction(g){if(!g||g.mapping!=='standard')return '';const p=i=>g.buttons[i]?.pressed;return p(14)||g.axes[0]<-.6?'left':p(15)||g.axes[0]>.6?'right':p(12)||g.axes[1]<-.6?'up':p(13)||g.axes[1]>.6?'down':p(0)?'accept':p(1)?'back':''}
export function shouldDispatch(action,previous,elapsed){return !!action&&(action!==previous||(['left','right','up','down'].includes(action)&&elapsed>=300))}
if(typeof document!=='undefined'){
 const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
 const active=()=>document.body.classList.contains('tv-mode')&&!document.hidden&&!document.getElementById('modal').open&&!document.querySelector('.online-guest-screen[open]');
 const scope=()=>[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
 const nodes=()=>[...scope().querySelectorAll('button,summary,[role="button"],input,select,a[href]')].filter(n=>!n.disabled&&n.tabIndex>=0&&n.getClientRects().length&&!n.closest('[hidden]')&&getComputedStyle(n).visibility!=='hidden');
 function act(key){if(!active())return;const current=document.activeElement;if(key==='back'){const d=scope();if(d.tagName==='DIALOG')d.close();return}if(key==='accept'){if(nodes().includes(current)&&current.matches('button,summary,[role="button"],a[href]'))current.click();return}const items=nodes(),r=items.includes(current)?current.getBoundingClientRect():null;const target=directionTarget(r,items.filter(n=>n!==current).map(n=>({id:n,rect:n.getBoundingClientRect()})),...dirs[key]);target?.focus();target?.scrollIntoView({block:'nearest',inline:'nearest'});}
 document.addEventListener('keydown',e=>{if(!active()||e.target.matches?.('input,select,textarea,[contenteditable]'))return;const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(key){e.preventDefault();act(key)}});
 let previous='',stamp=0,armed=false;
 setInterval(()=>{if(!active()){previous='';armed=false;return}let g;try{g=[...navigator.getGamepads()].find(p=>p?.mapping==='standard')}catch{}const key=padAction(g),now=performance.now();if(!key){armed=true;previous='';return}if(!armed)return;if(shouldDispatch(key,previous,now-stamp)){act(key);stamp=now}previous=key},100);
 const modal=document.getElementById('modal'),full=document.getElementById('full');const old=full.onclick;full.onclick=async()=>{if(modal.classList.contains('mobile-theater')){modal.classList.remove('mobile-theater');full.setAttribute('aria-pressed','false');return}if(!document.fullscreenElement&&(!document.fullscreenEnabled||!modal.querySelector('.player-wrap')?.requestFullscreen)){modal.classList.add('mobile-theater');full.setAttribute('aria-pressed','true');return}const wasFull=!!document.fullscreenElement;await old?.();if(!wasFull&&!document.fullscreenElement&&modal.open){modal.classList.add('mobile-theater');full.setAttribute('aria-pressed','true')}};modal.addEventListener('close',()=>{modal.classList.remove('mobile-theater');full.setAttribute('aria-pressed','false')});
}
