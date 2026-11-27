import QRCode from './vendor/qr/index.js';
import levels from './vendor/qr/QRErrorCorrectLevel.js';
export function invitationPath(room){return '/#room/'+room.code+(room.private?'/'+room.invite:'')}
export function qrSvg(url){
 if(typeof url!=='string'||url.length>400||!/^[\x20-\x7e]+$/.test(url))throw Error('Invalid invitation URL');
 const q=new QRCode(-1,levels.M);q.addData(url);q.make();const n=q.getModuleCount(),size=n+8;let d='';
 for(let row=0;row<n;row++)for(let col=0;col<n;col++)if(q.isDark(row,col))d+=`M${col+4} ${row+4}h1v1h-1z`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="white"/><path fill="black" d="${d}"/></svg>`;
}
