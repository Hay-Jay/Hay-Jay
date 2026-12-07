const { chromium } = require('playwright');
const url='file://'+process.argv[2];
(async () => {
  const b = await chromium.launch();
  const errs=[];
  // social + lawn sign at exact pixel size
  const p1 = await b.newPage({ viewport:{width:2500,height:2000}, deviceScaleFactor:1 });
  p1.on('pageerror',e=>errs.push(e.message)); p1.on('requestfailed',r=>errs.push('fail '+r.url()));
  await p1.goto(url); await p1.evaluate(()=>document.fonts.ready); await p1.waitForTimeout(700);
  for (const id of ['post-hero','post-prices','post-tonight','story','fb-cover','listing','profile','joke-ridge','joke-back']) await (await p1.$('#'+id)).screenshot({path:`out/social/${id}.png`});
  await (await p1.$('#lawnsign')).screenshot({path:'out/previews/lawn-sign.png'});
  // print previews at 2x
  const p2 = await b.newPage({ viewport:{width:2500,height:2000}, deviceScaleFactor:2 });
  await p2.goto(url); await p2.evaluate(()=>document.fonts.ready); await p2.waitForTimeout(700);
  for (const id of ['flyer','poster','dh-front','dh-back','bc-front','bc-back','referral','note']) await (await p2.$('#'+id)).screenshot({path:`out/previews/${id}.png`});
  await p2.evaluate(()=>{document.body.style.background='transparent';document.querySelector('.board').style.background='transparent';}); await (await p2.$('#sticker')).screenshot({path:'out/previews/sticker.png',omitBackground:true});
  // print PDFs
  const pdfs=[
    ['#flyer','flyer-half-page-5.5x8.5.pdf','5.5in','8.5in',null],
    ['#flyer','flyer-2-per-letter-sheet.pdf','11in','8.5in','twoup'],
    ['#poster','poster-letter-tear-off.pdf','8.5in','11in',null],
    ['#doorhanger','door-hanger-4.25x11-front-back.pdf','4.25in','11in','stack'],
    ['#bizcard','business-card-3.5x2-front-back.pdf','3.5in','2in','stack'],
    ['#referral','referral-card-3.5x2.pdf','3.5in','2in',null],
    ['#lawnsign','lawn-sign-24x18.pdf','24in','18in',null],
    ['#note','we-cleared-your-walk-note-4.25x5.5.pdf','4.25in','5.5in',null],
    ['#sticker','sticker-3in-round.pdf','3in','3in',null],
  ];
  for (const [sel,name,w,h,mode] of pdfs){
    const p = await b.newPage(); await p.goto(url); await p.evaluate(()=>document.fonts.ready);
    await p.evaluate(([sel,mode,w,h])=>{
      const el=document.querySelector(sel); let node;
      if(mode==='twoup'){ node=document.createElement('div'); node.style.cssText='display:flex;width:1056px;height:816px;background:#fff'; const a=el.cloneNode(true), c=el.cloneNode(true); a.id=''; c.id=''; const cut=document.createElement('div'); cut.style.cssText='width:0;border-left:1.5px dashed #9aa7b8;height:816px'; node.append(a,cut,c); }
      else if(mode==='stack'){ node=el.cloneNode(true); node.style.display='block'; node.style.gap='0'; }
      else node=el.cloneNode(true);
      document.body.innerHTML=''; document.body.appendChild(node);
      const st=document.createElement('style'); st.textContent=`@page{size:${w} ${h};margin:0} html,body{margin:0;padding:0;background:#fff} .item{margin:0}`; document.head.appendChild(st);
    },[sel,mode,w,h]);
    await p.waitForTimeout(400);
    await p.pdf({path:'out/print/'+name,width:w,height:h,printBackground:true,margin:{top:0,right:0,bottom:0,left:0}});
    await p.close();
  }
  await b.close();
  console.log('errors:',JSON.stringify(errs));
})();
