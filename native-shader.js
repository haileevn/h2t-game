(function(root){
 const presets=Object.freeze(['2xScaleHQ.glslp','4xScaleHQ.glslp','sabr','crt-aperture.glslp','crt-easymode.glslp','crt-geom.glslp','crt-mattias.glslp','crt-beam','crt-caligari','crt-lottes','crt-zfast','crt-yeetron','bicubic','mix-frames']);
 function bridge(win){const gm=win?.EJS_emulator?.gameManager;const toggle=typeof gm?.toggleShader==='function'?gm.toggleShader.bind(gm):typeof gm?.functions?.toggleShader==='function'?gm.functions.toggleShader.bind(gm.functions):null;return {available:!!toggle,setEnabled(enabled){if(typeof enabled!=='boolean')throw Error('Invalid shader state');if(!toggle)throw Error('Core không cung cấp shader API');toggle(enabled?1:0);}}}
 // Only operate on an actual engine-owned select with an unambiguous preset.
 function findPreset(doc,name){
  if(!presets.includes(name))throw Error('Shader không hợp lệ');
  const matches=[];
  for(const select of doc?.querySelectorAll('select')||[]){
   const options=Array.from(select.options||[]);
   if(!options.some(o=>presets.includes(o.value)&&o.value!==name))continue;
   const target=options.find(o=>o.value===name&&!o.disabled);
   if(target&&!select.disabled)matches.push({select,target});
  }
  return matches.length===1?matches[0]:null;
 }
 function selectPreset(win,name){const match=findPreset(win?.document,name);if(!match)throw Error('Engine không cung cấp menu shader tương thích; chọn thủ công trong Settings');match.select.value=match.target.value;match.select.dispatchEvent(new win.Event('change',{bubbles:true}));return match.select.value===name;}
 function profileKey(game){return 'h2t-shader-v1:'+JSON.stringify([game.system,String(game.id)]);}
 function readProfile(storage,game){try{const value=storage.getItem(profileKey(game));return presets.includes(value)?value:'off'}catch{return 'off'}}
 function writeProfile(storage,game,value){if(value!=='off'&&!presets.includes(value))throw Error('Shader không hợp lệ');storage.setItem(profileKey(game),value);}
 function availablePresets(win){return presets.filter(name=>!!findPreset(win?.document,name));}
 function applyPreset(win,name){const b=bridge(win);try{if(!b.available)throw Error("Core chưa hỗ trợ API");if(name!=="off"&&!selectPreset(win,name))throw Error("Menu không nhận lựa chọn");b.setEnabled(name!=="off");return {ok:true,name};}catch(e){let fallback=false;try{b.setEnabled(false);fallback=true}catch{}return {ok:false,error:e.message,fallback};}}
 function fpsDelta(a,b,ms){return Number.isFinite(a)&&Number.isFinite(b)&&b>=a&&ms>0?(b-a)*1000/ms:null;}
 root.H2TNativeShader={bridge,presets,findPreset,selectPreset,profileKey,readProfile,writeProfile,availablePresets,applyPreset,fpsDelta};
})(globalThis);
