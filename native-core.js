(function(root){
 const buttons=Object.freeze({b:0,select:2,start:3,up:4,down:5,left:6,right:7,a:8});
 const common={select:2,start:3,up:4,down:5,left:6,right:7};
 const profiles=Object.freeze({
 NES:{map:buttons,actions:[['b','Turbo B',true],['a','Turbo A',true],['b','B'],['a','A']]},
 SNES:{map:{...common,b:0,y:1,a:8,x:9,l:10,r:11},actions:[['l','L'],['r','R'],['y','Y'],['x','X'],['b','B'],['a','A']]},
 GBA:{map:{...common,b:0,a:8,l:10,r:11},actions:[['l','L'],['r','R'],['b','B'],['a','A']]},
 PS1:{map:{...common,cross:0,square:1,circle:8,triangle:9,l1:10,r1:11,l2:12,r2:13},actions:[['l2','L2'],['r2','R2'],['l1','L1'],['r1','R1'],['square','□'],['triangle','△'],['cross','×'],['circle','○']]},
 GB:{map:buttons,actions:[['b','B'],['a','A']]},
 GBC:{map:buttons,actions:[['b','B'],['a','A']]}
 });
 function profile(system){return Object.hasOwn(profiles,system)?profiles[system]:null;}
 function bridge(win){const gm=win?.EJS_emulator?.gameManager;return {
 input(key,down,player=0,system="NES"){const map=profile(system)?.map;if(!map||!Object.hasOwn(map,key)||!Number.isInteger(player)||player<0||player>3||typeof gm?.functions?.simulateInput!=='function')return false;gm.functions.simulateInput(player,map[key],down?1:0);return true;},
 frames(){try{const n=gm?.functions?.getFrameNum?.();return Number.isFinite(n)&&n>=0?n:null}catch{return null}},
 canSave(){return typeof gm?.getState==='function'&&typeof gm?.loadState==='function'},
 async screenshot(){if(typeof gm?.screenshot!=='function')throw Error('Core chưa hỗ trợ screenshot');return new Blob([new Uint8Array(await gm.screenshot())],{type:'image/png'})}
 }}
 // Minimum pulse duration, with immediate forced release on lifecycle changes.
 function pulseGate(send,{minimum=50,now=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout}={}){
  const held=new Map();
  function end(key,entry){if(held.get(key)!==entry)return;held.delete(key);if(entry.timer!=null)cancel(entry.timer);send(key,false);}
  return {press(key){let entry=held.get(key);if(entry){if(entry.timer!=null)cancel(entry.timer);entry.timer=null;return;}send(key,true);held.set(key,{at:now(),timer:null});},release(key){const entry=held.get(key);if(!entry||entry.timer!=null)return;const wait=minimum-(now()-entry.at);if(wait<=0)end(key,entry);else entry.timer=schedule(()=>end(key,entry),wait);},reset(){for(const [key,entry] of held)end(key,entry);}};
 }
 root.H2TNative={bridge,buttons,pulseGate,profile};
})(globalThis);
