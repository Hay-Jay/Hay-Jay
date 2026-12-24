// node cover.cjs <id> "<line 1><br><line 2>" : the opening frame with the name of the series on the yellow band -> kit/covers/<id>.png
const { chromium } = require('playwright');const R=require('path').resolve(__dirname,'..');const [id,txt]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+R+'/studio.html?render=1');await p.evaluate(()=>window.__ready);
await p.evaluate(async([id,txt])=>{window.__build(id);await window.__fitted;window.__seek(0);const s=document.querySelector('.scene');s.querySelector('.cap')?.remove();s.querySelector('.d-body').insertAdjacentHTML('beforeend',`<div class="d-line">${txt}</div>`);await Promise.all([...s.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})))},[id,txt]);
await p.screenshot({path:`${R}/kit/covers/${id}.png`});await b.close()})();
