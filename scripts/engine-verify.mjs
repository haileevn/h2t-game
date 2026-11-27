import {verifyEngine} from '../engine-integrity.js';
console.log(JSON.stringify(await verifyEngine(process.argv[2]||'engine-data'),null,2));
