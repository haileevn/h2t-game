// Independent presentation controls; no emulator internals or frame readback.
(function(root){
 const presets=Object.freeze({pixel:{render:'pixelated',filter:'none',scan:0},smooth:{render:'auto',filter:'none',scan:0},vivid:{render:'auto',filter:'contrast(1.08) saturate(1.18)',scan:0},crt:{render:'auto',filter:'contrast(1.05) saturate(.9)',scan:.18}});
 function normalize(raw={}){return {preset:Object.hasOwn(presets,raw?.preset)?raw.preset:'smooth',brightness:Number.isFinite(raw?.brightness)?Math.min(130,Math.max(70,raw.brightness)):100};}
 function css(raw){const s=normalize(raw),p=presets[s.preset];return `#game canvas{image-rendering:${p.render}!important;filter:brightness(${s.brightness}%) ${p.filter==='none'?'':p.filter}!important} #game{position:relative} #game::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:2;background:repeating-linear-gradient(0deg,rgba(0,0,0,${p.scan}) 0px,rgba(0,0,0,${p.scan}) 1px,transparent 1px,transparent 3px);${p.scan?'':'display:none'}}`;}
 root.H2TGraphics={normalize,css,presets};
})(globalThis);
