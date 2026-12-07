const { chromium } = require('playwright');
const fs=require('fs');
const [,, site, overlayPath, shovelPath, startF, endF, W, H] = process.argv;
const FPS=30, DUR=18;
const KEYS=[[0,0],[3.0,0.24],[6.0,0.58],[10.5,0.86],[13.0,0.945],[18,0.95]];   // stay in the story; the quote builder starts after 0.95
const P=t=>{ for(let i=1;i<KEYS.length;i++){ const [t0,p0]=KEYS[i-1],[t1,p1]=KEYS[i]; if(t<=t1){ const k=(t-t0)/(t1-t0); const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; return p0+(p1-p0)*(0.35*k+0.65*e); } } return KEYS[KEYS.length-1][1]; };
(async () => {
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const page = await b.newPage({ viewport:{width:+W,height:+H}, deviceScaleFactor:1 });
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.addInitScript(()=>{ let t=0; const q=[]; window.__vt={ step(ms){ t+=ms; const cbs=q.splice(0); cbs.forEach(cb=>{ try{cb(t)}catch(e){console.error(e)} }); } };
    performance.now=()=>t; window.requestAnimationFrame=cb=>{ q.push(cb); return q.length; }; window.cancelAnimationFrame=()=>{}; });
  await page.goto('file://'+site); await page.evaluate(()=>document.fonts.ready);
  const ov=fs.readFileSync(overlayPath,'utf8').replace('__SHOVEL__','file://'+shovelPath);
  await page.addScriptTag({content:ov});
  await page.waitForTimeout(1500);
  const geo=await page.evaluate(()=>{ const s=document.getElementById('scrolly'); const top=s.getBoundingClientRect().top+scrollY; return {top,tops:[...s.querySelectorAll('.beat')].map(e=>e.offsetTop)}; });
  const BP=[0,0.24,0.47,0.72,0.93,1];
  const scrollFor=p=>{ for(let i=0;i<BP.length-1;i++) if(p<=BP[i+1]){ return geo.top+geo.tops[i]+(p-BP[i])/(BP[i+1]-BP[i])*(geo.tops[i+1]-geo.tops[i]); } return geo.top+geo.tops[BP.length-1]; };
  // warm up: settle the scene at the first frame's moment
  const f0=+startF; const tw=f0/FPS;
  // warm up for 3 s of timeline so the eased camera and story state match an unbroken render
  const W0=tw-3;
  await page.evaluate(y=>scrollTo(0,y),Math.round(scrollFor(P(Math.max(0,W0)))));
  for(let k=0;k<90;k++){ const t=Math.max(0,W0+k/30); await page.evaluate(([y,t])=>{scrollTo(0,y); window.__ad(t); window.__vt.step(1000/30);},[Math.round(scrollFor(P(t))),t]); }
  const t0=Date.now();
  for(let f=f0; f<+endF; f++){
    const t=f/FPS;
    await page.evaluate(([y,t])=>{ scrollTo(0,y); window.__ad(t); window.__vt.step(1000/30); },[Math.round(scrollFor(P(t))),t]);
    await page.screenshot({path:`frames/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});
  }
  console.log(`frames ${f0}-${endF} in ${((Date.now()-t0)/1000).toFixed(1)}s`, errs.length?JSON.stringify(errs.slice(0,3)):'');
  await b.close();
})();
