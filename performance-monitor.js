(function(root){
 function sample(a,b){if(!a||!b||!Number.isFinite(a.frames)||!Number.isFinite(b.frames)||!Number.isFinite(a.time)||!Number.isFinite(b.time)||b.frames<a.frames||b.time<=a.time||b.time-a.time>5000)return null;const fps=(b.frames-a.frames)*1000/(b.time-a.time);return {fps,frameMs:fps>0?1000/fps:null};}
 function guard({threshold=40,windows=3}={}){let low=0;return {reset(){low=0},update(s){if(!s||!Number.isFinite(s.fps)||s.fps<=0||s.fps>=threshold){low=0;return false}if(++low>=windows){low=0;return true}return false}}}
 root.H2TPerformance={sample,guard};
})(globalThis);
