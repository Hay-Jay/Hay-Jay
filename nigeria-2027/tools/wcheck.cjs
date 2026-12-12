// Check caption word timings: node tools/wcheck.cjs . <video-id>  (run from nigeria-2027)
const fs=require('fs'),vm=require('vm');const dir=process.argv[2],id=process.argv[3];
const ctx={window:{},console};ctx.window.CLIPS=new Proxy({},{get:()=>({})});ctx.marksHtml=()=>'';vm.createContext(ctx);
for(const f of ['assets/clips/clips.js','videos.js','vo/words.js'])try{vm.runInContext(fs.readFileSync(dir+'/'+f,'utf8').replace(/\bwindow\./g,'window.'),ctx)}catch(e){console.log('load',f,e.message)}
const N=ctx.window.NARRATION[id],W=ctx.window.VO_WORDS[id];const V=ctx.window.VIDEOS.find(v=>v.id===id);
N.forEach((l,i)=>{const t=(Array.isArray(l)?l[1]:l);const n=t.replace(/\.\.\./g,'…').split(/\s+/).filter(Boolean).length;const w=W[i];console.log(i,'words',n,'times',w?w.length-1:'-',w&&w.length-1!==n?'MISMATCH':'', 'cap:',V.scenes[i]&&V.scenes[i].cap?1:0)});
