import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const html = await readFile(new URL('../index.html', import.meta.url));
const csv = await readFile(new URL('../import-to-update/PermaGrid_Hex_Grid_IDs_v2.4_with_colors.csv', import.meta.url),'utf8');
const sourceText=html.toString('utf8');
const embedded=sourceText.match(/const DEFAULT_DICTIONARY_CSV = ("(?:[^"\\]|\\.)*");/);
assert(embedded && JSON.parse(embedded[1])===csv,'built-in dictionary must match source CSV exactly');
const sourceRows=csv.trim().split(/\r?\n/).slice(1).map(r=>r.split(','));
const server = createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true});
const url='http://127.0.0.1:'+server.address().port;
const widths=[[320,568],[393,852],[768,1024],[1024,600],[1280,748],[1366,768],[1920,1080]];
try {
 for(const [width,height] of widths){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<=768,isMobile:width<=768,acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.locator('#appVersionDisplay').waitFor();
  assert.equal(await page.locator('#appVersionDisplay').textContent(),'v14.9.19');
  assert.equal(await page.locator('#dictCount').textContent(),String(sourceRows.length));
  assert.equal(await page.locator('#gridRadius').inputValue(),'30');
  assert.equal(await page.locator('#chipCount').textContent(),'tiles 2791');
  assert.equal(await page.locator('#chipZoom').textContent(),'zoom 50%');
  for(const [id,value] of [['bgScale',3],['bgOpacity',1],['gridOpacity',0.4],['fillOpacity',0.8]])assert.equal(Number(await page.locator('#'+id).inputValue()),value);
  assert(await page.locator('#bgLock').isChecked());
  assert.match(await page.locator('#dictStatus').textContent(),/default/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'page overflow '+width);
  for(const id of ['tool','valueId','slotPos','slotAuto','stackPaint','brushRadius','toggleIds','idFontSize','hexSize','gridRadius','orientation','fit','center','copyBtn','pasteBtn','undoBtn','redoBtn','pasteBoundaryQuick','clear']){
   const el=page.locator('#'+id);
   await el.scrollIntoViewIfNeeded();
   const visible=await el.evaluate(e=>{const r=e.getBoundingClientRect(), h=document.querySelector('#hudControls').getBoundingClientRect();return r.left>=h.left-2&&r.right<=h.right+2&&r.top>=h.top-2&&r.bottom<=h.bottom+2;});
   assert(visible,id+' clipped at '+width);
  }
  assert.equal(await page.locator('#pasteBoundaryQuick').textContent(),'Paste map');
  assert(await page.locator('#pasteBoundaryQuick').evaluate(e=>e.previousElementSibling?.id==='redoBtn'&&e.nextElementSibling?.id==='clear'));
  const pair=await page.evaluate(()=>{const h=document.getElementById('hexSize').getBoundingClientRect(),f=document.getElementById('idFontSize').getBoundingClientRect();return {sameRow:Math.abs(h.top-f.top)<1,adjacent:h.right<=f.left+1,hexWidth:h.width,fontWidth:f.width};});
  assert(pair.sameRow&&pair.adjacent&&pair.hexWidth>40&&pair.fontWidth>40,'size controls not adjacent at '+width);
  const ids=page.locator('#toggleIds');
  await ids.uncheck();assert.equal(await ids.isChecked(),false);await ids.check();
  await page.locator('#toggleHud').click();assert.equal(await page.locator('#hudControls').isVisible(),false);
  await page.locator('#toggleHud').click();assert.equal(await page.locator('#hudControls').isVisible(),true);
  for(const id of ['dictFile','restoreDict','bgFile','pasteBoundary','importFile','importBtn','export','exportPng','exportFullPng','mcpRun','mcpConnect','mcpDisconnect','applyToSel','saveNotes','applyColors','applyOverride','bgScale','gridOpacity','fillOpacity']){
   const el=page.locator('#'+id);await el.scrollIntoViewIfNeeded();assert(await el.isVisible(),id+' invisible');
   const rect=await el.boundingBox();assert(rect&&rect.x>=-2&&rect.x+rect.width<=width+2,id+' horizontal clipping '+width);
  }
  assert.equal(await page.locator('#mcpCard').evaluate(e=>e.parentElement.tagName),'ASIDE');
  assert.deepEqual(errors,[],'runtime errors at '+width);
  await page.close();
  console.log('Responsive layout passed:',width,height);
 }
 const page=await browser.newPage({viewport:{width:1366,height:900},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(url);
 const el=id=>page.locator('#'+id);
 // Verify the full built-in dictionary via the actual CSV export.
 const defaultDownload=page.waitForEvent('download');await el('exportDict').click();const defaultFile=await defaultDownload;
 const exportedRows=(await readFile(await defaultFile.path(),'utf8')).trim().split(/\r?\n/).slice(1).map(r=>r.replace(/"/g,'').toLowerCase()).sort();
 assert.deepEqual(exportedRows,sourceRows.map(r=>r.join(',').toLowerCase()).sort());
 await el('clearDict').click();assert.equal(await el('dictCount').textContent(),'0');
 await el('restoreDict').click();assert.equal(await el('dictCount').textContent(),String(sourceRows.length));
 await el('toggleHud').click();
 // Paint at center, switch types, notes, undo/redo and orientation.
 const canvas=await el('c').boundingBox();assert(canvas);
 await page.mouse.click(canvas.x+canvas.width/2,canvas.y+canvas.height/2);
 await page.waitForFunction(()=>document.getElementById('chipCount').textContent.includes('1'));
 assert.equal(await el('selName').textContent(),'Black Locust');
 assert.equal((await el('selColor').textContent()).toLowerCase(),'#deded7');
 await el('selNotes').fill('QC sample');await el('saveNotes').click();
 await el('toggleHud').click();await el('undoBtn').click();await el('redoBtn').click();
 await el('orientation').selectOption('flat');await el('fit').click();
 // Dictionary and offline MCP command.
 await el('dictFile').setInputFiles({name:'plants.csv',mimeType:'text/csv',buffer:Buffer.from('id,name,color\n12,Apple,#5bcf6a\n')});
 await page.waitForFunction(()=>document.getElementById('dictCount').textContent.trim()==='1');
 await el('mcpCommand').fill('paint path 1 radius 0 at -3,5');await el('mcpRun').click();
 // JSON export and import.
 const exported=page.waitForEvent('download');await el('export').click();const download=await exported;
 const json=JSON.parse(await readFile(await download.path(),'utf8'));assert(json.tiles.length>=2);
 assert(json.tiles.some(t=>t.notes==='QC sample'));assert(json.tiles.some(t=>t.type==='path'));
 await el('importFile').setInputFiles({name:'map.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(json))});await el('importBtn').click();
 // Tiny PNG background, image export, dictionary export.
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aY2QAAAAASUVORK5CYII=','base64');
 await el('bgFile').setInputFiles({name:'background.png',mimeType:'image/png',buffer:png});
 await page.waitForFunction(()=>!document.getElementById('bgFile').disabled);
 await el('bgLock').check();
 for(const id of ['exportPng','exportFullPng','exportDict']){const event=page.waitForEvent('download');await el(id).click();const file=await event;assert((await readFile(await file.path())).length>0,id+' empty download');}
 // Exercise the image clipboard path with a controlled PNG and browser clipboard mock.
 await page.evaluate(async()=>{
   const c=document.createElement('canvas');c.width=1200;c.height=800;const ctx=c.getContext('2d');ctx.fillStyle='#426648';ctx.fillRect(0,0,240,160);
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{read:async()=>[{types:['image/png'],getType:async()=>blob}]}});
 });
 await el('pasteBoundary').click();await page.waitForFunction(()=>document.getElementById('pasteBoundaryStatus').textContent.includes('imported, centered'));
 await page.waitForFunction(()=>{const b=document.getElementById('pasteBoundaryQuick');return !b.disabled&&b.textContent==='Paste map';});
 assert.equal(await el('pasteBoundaryQuick').textContent(),'Paste map');
 const clipExport=page.waitForEvent('download');await el('export').click();const clipFile=await clipExport;
 const pasted=JSON.parse(await readFile(await clipFile.path(),'utf8'));
 assert(pasted.background.dataUrl.startsWith('data:image/png;base64,'));
 assert.deepEqual(pasted.background.transform,{x:-1800,y:-1200,scale:3});
 assert(pasted.grid.radius>=30);
 assert.equal(await el('chipZoom').textContent(),'zoom 50%');
 const fileBytes=Buffer.from(pasted.background.dataUrl.split(',')[1],'base64');
 await el('bgFile').setInputFiles({name:'boundary.png',mimeType:'image/png',buffer:fileBytes});
 await page.waitForFunction(()=>!document.getElementById('bgFile').disabled);
 const uploadExport=page.waitForEvent('download');await el('export').click();const uploaded=JSON.parse(await readFile(await (await uploadExport).path(),'utf8'));
 assert.deepEqual(uploaded.background.transform,pasted.background.transform);assert.equal(uploaded.grid.radius,pasted.grid.radius);assert.deepEqual(uploaded.tiles,pasted.tiles);
 assert.equal(pasted.background.locked,true);assert.equal(pasted.background.opacity,1);assert.equal(pasted.tiles.length,json.tiles.length);
 // Slider scales around the existing center, regardless of image size or offset.
 async function exportMapState(){
   const event=page.waitForEvent('download');await el('export').click();const file=await event;
   return JSON.parse(await readFile(await file.path(),'utf8'));
 }
 const centerOf=(tr,w,h)=>[tr.x+w*tr.scale/2,tr.y+h*tr.scale/2];
 const near=(a,b)=>assert(a.every((v,i)=>Math.abs(v-b[i])<1e-8),'background center moved: '+a+' vs '+b);
 async function setScale(value){await el('bgScale').evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));},value);}
 for(const scale of [0.5,3.2,1.94]){
   await setScale(scale);const state=await exportMapState();
   assert.equal(state.background.transform.scale,scale);
   near(centerOf(state.background.transform,1200,800),[0,0]);
   assert.deepEqual(state.tiles,pasted.tiles);
 }
 // Move the anchor off-center via the existing cursor-anchored wheel behavior.
 await el('bgLock').uncheck();
 if(!await el('hudControls').isVisible())await el('toggleHud').click();
 await el('tool').selectOption('movebg');
 await el('toggleHud').click();
 const box=await el('c').boundingBox();await page.mouse.move(box.x+box.width*0.72,box.y+box.height*0.65);await page.mouse.wheel(0,-100);
 const shifted=await exportMapState();const anchor=centerOf(shifted.background.transform,1200,800);
 assert(Math.hypot(...anchor)>0.01,'expected deliberately offset background');
 for(const scale of [0.7,2.4,1.1]){
   await setScale(scale);const state=await exportMapState();
   near(centerOf(state.background.transform,1200,800),anchor);
   assert.equal(state.background.transform.scale,scale);
   assert.deepEqual(state.tiles,pasted.tiles);
 }
 // Native paste event: no selected hex needed, no tile changes.
 await page.evaluate(async()=>{
   document.activeElement?.blur();
   const c=document.createElement('canvas');c.width=96;c.height=64;const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
   const transfer=new DataTransfer();transfer.items.add(new File([blob],'boundary.png',{type:'image/png'}));
   window.dispatchEvent(new ClipboardEvent('paste',{clipboardData:transfer,cancelable:true}));
 });
 await page.waitForFunction(()=>!document.getElementById('pasteBoundary').disabled);
 const nativeExport=page.waitForEvent('download');await el('export').click();const nativeFile=await nativeExport;
 const native=JSON.parse(await readFile(await nativeFile.path(),'utf8'));assert.deepEqual(native.background.transform,{x:-192,y:-128,scale:4});assert(native.grid.radius>=30);
 assert.equal(native.tiles.length,pasted.tiles.length);
 await el('restoreDict').click();assert.equal(await el('dictCount').textContent(),String(sourceRows.length));
 assert.deepEqual(errors,[]);
 await page.close();console.log('Core painting, notes, history, orientation, dictionary, MCP command, JSON and image exports passed');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
