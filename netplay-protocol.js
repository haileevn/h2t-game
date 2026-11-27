export const KEYS=['up','down','left','right','a','b','start','select'];
export function compatible(a,b,expected){return !!(a&&b&&a.hash===expected&&b.hash===expected&&a.core==='nes'&&b.core==='nes'&&a.version===b.version&&a.version!=='unverified'&&a.version.length>0)}
export function validHello(m){return typeof m.hash==='string'&&/^[a-f0-9]{64}$/.test(m.hash)&&m.core==='nes'&&typeof m.version==='string'&&m.version.length<=80&&m.version.length>0}
export function acceptInput(last,m){return KEYS.includes(m.key)&&typeof m.down==='boolean'&&Number.isSafeInteger(m.seq)&&m.seq>last}
export function iceConfig(env){let urls=(env.NETPLAY_ICE_URLS||'').split(',').map(s=>s.trim()).filter(Boolean);if(urls.length>8||urls.some(s=>! /^(stun|stuns|turn|turns):[^\s]+$/.test(s)))throw Error('Invalid NETPLAY_ICE_URLS');return urls.map(url=>({urls:url,...(/^turns?:/.test(url)?{username:env.NETPLAY_TURN_USER||'',credential:env.NETPLAY_TURN_PASSWORD||''}:{})}))}
// Pure role/epoch check for the host-based Remote Play signaling channel.
export function validRemoteSignal(m,isHost){return !!(m&&m.type==='signal'&&['offer','answer','ice'].includes(m.kind)&&m.data&&typeof m.data==='object'&&JSON.stringify(m.data).length<=24000&&typeof m.epoch==='string'&&/^[a-f0-9]{16}$/.test(m.epoch)&&(m.kind==='ice'||isHost&&m.kind==='offer'||!isHost&&m.kind==='answer'))}
