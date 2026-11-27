(function(root){
 const ids=['up','left','right','down','b-turbo','a-turbo','b','a','select','start'];
 const positions=[[19,19],[7,42],[31,42],[19,65],[66,19],[86,19],[66,53],[86,53],[40,85],[60,85]];
 const clamp=(v,d,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):d;
 function normalize(raw){const out={};for(const orientation of ['portrait','landscape']){const p=raw?.[orientation];out[orientation]={opacity:clamp(p?.opacity,100,20,100),size:clamp(p?.size,44,28,72),turbo:clamp(p?.turbo,65,35,200),buttons:{}};ids.forEach((id,i)=>{const b=p?.buttons?.[id];out[orientation].buttons[id]={x:clamp(b?.x,positions[i][0],5,95),y:clamp(b?.y,positions[i][1],8,92)}})}return out}
 function mirror(raw,o){const v=normalize(raw);for(const b of Object.values(v[o].buttons))b.x=100-b.x;return v}
 const api={ids,normalize,mirror};if(typeof module!=='undefined')module.exports=api;root.H2TLayout=api;
})(globalThis);
