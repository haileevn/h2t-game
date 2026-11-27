export function releaseProfile(env=process.env){
 const mode=env.RELEASE_PROFILE||'standard';
 if(!['standard','lab'].includes(mode))throw Error('RELEASE_PROFILE must be standard or lab');
 return {mode,experimental:mode==='lab'};
}
