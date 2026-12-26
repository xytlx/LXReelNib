const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {performance}=require('node:perf_hooks');
const [file,channel]=process.argv.slice(2);
assert.ok(file && path.isAbsolute(file) && ['msedge','chrome'].includes(channel),
  'Pass the absolute HTML path and msedge or chrome');
assert.ok(fs.existsSync(file),'Missing standalone application');
const url=pathToFileURL(file).href;
const captures=process.env.REEL_CAPTURES;
const results={channel};
function wav(seed){
  // Quiet, aperiodic noise bursts. No recorded material.
  const n=8000*36, b=Buffer.alloc(n*2+44);
  b.write('RIFF'); b.writeUInt32LE(b.length-8,4); b.write('WAVEfmt ',8);
  b.writeUInt32LE(16,16); b.writeUInt16LE(1,20); b.writeUInt16LE(1,22);
  b.writeUInt32LE(8000,24); b.writeUInt32LE(16000,28); b.writeUInt16LE(2,32);
  b.writeUInt16LE(16,34); b.write('data',36); b.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    b.writeInt16LE(Math.round((seed/2**32-.5)*1800*Math.max(0,Math.sin(i/1200))),44+i*2);
  }
  return {name:'Session 01.wav',mimeType:'audio/wav',buffer:b,lastModified:123456789};
}
const a=wav(12), b=wav(34);
const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'reelnib-'));
const disk=[a,b].map((item,i)=>{
  const dir=path.join(folder,String(i));
  fs.mkdirSync(dir);
  const target=path.join(dir,item.name);
  fs.writeFileSync(target,item.buffer);
  fs.utimesSync(target,123456789,123456789);
  return target;
});
(async()=>{
  const browser=await chromium.launch({channel,headless:true});
  try{
    results.browser=browser.version();
    const errors=[];
    const newContext=async()=>{
      const ctx=await browser.newContext({locale:'zh-CN',offline:true,viewport:{width:1440,height:900},
        acceptDownloads:true});
      ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request')});
      ctx.on('page',p=>p.on('pageerror',e=>errors.push(String(e))));
      return ctx;
    };
    let ctx=await newContext(),page=await ctx.newPage();
    const $=s=>page.locator(s);
    const click=s=>$(s).click({timeout:3000});
    const press=k=>page.keyboard.press(k);
    const lang=async l=>assert.equal(await $('html').getAttribute('lang'),l);
    const count=async n=>assert.equal(await $('.entry').count(),n);
    const ready=async()=>page.waitForFunction(()=>document.querySelector('#mark:enabled')&&
      document.querySelector('audio').readyState>=1);
    const open=async files=>{
      await $('#files').setInputFiles(files);
      await page.waitForFunction(()=>document.body.dataset.loading==='false');
      await ready();
    };
    const shot=async name=>{
      if(captures)await page.screenshot({path:path.join(captures,name+'.png'),animations:'disabled'});
    };
    const position=()=>page.locator('audio').evaluate(el=>el.currentTime);
    const download=async(kind,batch=false)=>{
      await click('#export');
      await $('#scope').selectOption(batch?'all':'current');
      const promise=page.waitForEvent('download',{timeout:5000});
      await click('#'+kind);
      const item=await promise;
      assert.ok(item.suggestedFilename().endsWith('.'+kind));
      const contents=fs.readFileSync(await item.path(),'utf8');
      await item.delete();
      return contents;
    };
    const layout=async()=>{
      const bad=await page.evaluate(()=>[...document.querySelectorAll('body,button,label,h1,h2,.entry,.panel,header')]
        .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
        .map(el=>el.id||el.className||el.nodeName));
      assert.deepEqual(bad,[]);
    };
    await page.goto(url); await ready();await lang('en');
    assert.ok((await page.title()).includes('LXReelNib'));
    await count(4);await shot('en');
    await $('#speed').selectOption('1.25');
    assert.equal(await $('audio').evaluate(a=>a.playbackRate),1.25);
    await click('#mute');assert.equal(await $('audio').evaluate(a=>a.muted),true);
    await click('#mute');await $('#speed').selectOption('1');
    await $('#seek').focus();await press('Space');await press('Space');
    await $('#mark').focus();await press('k');
    assert.equal(await $('audio').evaluate(a=>a.paused),false);await press('k');
    await count(4);
    await click('#help');await press('Escape');
    await click('#play');
    await page.waitForFunction(()=>!document.querySelector('audio').paused);
    const start=await position();
    await page.waitForFunction(t=>document.querySelector('audio').currentTime>t+.1,start);
    await press('m');await count(5);await click('#play');
    await $('#tag').fill('Ideas');await $('#note').fill('Compare the two shorter pulses.');
    await $('#note').press('m'); await count(5);
    const typed=await $('#note').inputValue();
    const previous=await position();
    for(const width of [960,1280,1440]){
      await page.setViewportSize({width,height:width===960?720:900});
      for(const l of ['zh','en']){
        await click('#'+l);await lang(l==='zh'?'zh-CN':'en');await layout();
        assert.equal(await $('#note').inputValue(),typed);
        assert.ok(Math.abs(await position()-previous)<.05);
      }
    }
    await click('#delete');await count(4);await click('#undo');await count(5);
    await $('#search').fill('Ideas');await count(1);
    await $('#search').fill('nothing matching');await count(0);
    await $('#search').fill('');await count(5);
    assert.ok((await download('md')).includes('Compare the two shorter pulses'));
    await click('#zh');await page.reload();await ready();await lang('zh-CN');
    await click('#en');
    await open([a,b,a,{...a,name:'Bad.wav',buffer:Buffer.from('bad')}]);
    await count(0);
    assert.ok((await $('#notice').innerText()).includes('Bad.wav'));
    await click('#notice button');
    await click('#play');await page.waitForFunction(()=>document.querySelector('audio').currentTime>.15);
    await click('#play');await click('#forward');await click('#mark');
    await $('#tag').fill('Review');await $('#note').fill('Check the pause after the first burst.');
    await click('#forward');await click('#mark');await $('#tag').fill('Timing');
    await $('#note').fill('Start of the second sequence.');
    await click('#back');await $('.entry').last().click();
    assert.ok((await position())>10);
    await click('#forward');await click('#mark');
    await $('#tag').fill('Compare');await $('#note').fill('Replay this section at half speed.');
    await $('#speed').selectOption('.5');
    const preview=await download('csv',true);
    assert.ok(preview.includes('Replay this section at half speed.'));
    await shot('action');await click('#notice button');
    await click('#zh');await $('#tag').fill('回听');await $('#note').fill('减慢播放速度，对比这一组脉冲之间的停顿。');
    await $('#search').fill('回听');await count(1);await shot('zh');await $('#search').fill('');await click('#en');await click('#delete');await $('.entry').last().click();
    await $('#note').fill('=DANGER, "new"\n<script>Hi</script>');await $('#tag').fill('@tag');
    const saved=await position();
    await click('#library');await count(2);
    assert.equal(await $('.recording').count(),3);
    await $('.recording').last().click();await ready();await count(0);
    await click('#mark');await $('#note').fill('第二段录音');
    await click('#zh');
    const batch=await download('csv',true);
    assert.ok(batch.includes('第二段录音')&&batch.includes("'=DANGER")&&batch.includes("'@tag"));
    assert.equal(batch.match(/Session 01.wav/g).length,3);
    assert.equal(new Set([...batch.matchAll(/"([a-f0-9]{64})"/g)].map(m=>m[1])).size,2);
    const md=await download('md',true);
    assert.ok(md.includes('第二段录音')&&!md.includes('<script>'));
    assert.ok(!(await download('csv')).includes('DANGER'));
    await page.close();page=await ctx.newPage();await page.goto(url);await ready();await lang('zh-CN');
    await open([disk[1]]);await count(1);assert.equal(await $('#note').inputValue(),'第二段录音');
    await open([disk[0]]);await count(2);assert.ok(Math.abs(await position()-saved)<.2);
    await click('#en');
    await open([{...a,name:'Long'.repeat(48)+'.wav',buffer:wav(55).buffer}]);
    await page.setViewportSize({width:960,height:720});await layout();
    await click('#library');await layout();await press('Escape');
    await click('#mark');await $('#tag').fill('标'.repeat(40));await $('#note').fill('X'.repeat(500));
    await layout();await click('#zh');await layout();
    await page.evaluate(()=>document.documentElement.style.fontSize='20px');
    await layout();
    await click('#delete');await click('#undo');await count(1);
    assert.equal((await $('#note').inputValue()).length,500);
    await page.evaluate(()=>localStorage.setItem('LXReelNib.lang','unknown'));
    await page.reload();await ready();await lang('en');
    await page.evaluate(()=>localStorage.setItem('LXReelNib.practice','{'));
    await page.reload();await ready();
    assert.ok(await $('#warning').isVisible());
    await click('#mark');
    assert.equal(await page.evaluate(()=>localStorage.getItem('LXReelNib.practice')),'{');
    await open(disk);await count(2);
    await page.evaluate(()=>localStorage.clear());
    await page.reload();await ready();await open([disk[0]]);await count(0);
    for(const method of ['button','keyboard']){
      await ctx.close();ctx=await newContext();page=await ctx.newPage();
      await page.goto(url);await ready();await open([disk[0]]);await count(0);
      await $('#seek').focus();await press('Home');
      const t=performance.now();
      for(let i=0;i<30;i++){
        await press('ArrowRight');
        if(method==='button')await click('#mark');else await press('m');
      }
      const t1=performance.now();
      await count(30);
      const target=await position();
      assert.ok(target>29);
      await page.reload();await ready();await open([disk[0]]);await count(30);
      assert.ok(Math.abs(await position()-target)<.1);
      const t2=performance.now();
      const out=await download('csv');
      for(let i=1;i<=30;i++)assert.ok(out.includes('00:'+String(i).padStart(2,'0')+'.00'));
      assert.equal(out.trimEnd().split('\r\n').length,31);
      results[method]=[t1-t,t2-t1,performance.now()-t2].map(Math.round);
    }
    await page.addInitScript(()=>{
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(value.startsWith('{'))throw new DOMException('Test quota','QuotaExceededError');
        set.call(this,key,value);
      };
    });
    await page.reload();await ready();await click('#mark');
    assert.ok(await $('#warning').isVisible());await $('#note').fill('Storage full');
    assert.ok((await download('csv')).includes('Storage full'));
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}}));
    await page.reload();await ready();await lang('en');await click('#zh');
    await open([a]);await click('#mark');await $('#note').fill('临时记录');
    assert.ok(await $('#warning').isVisible());
    assert.ok((await download('csv')).includes('临时记录'));
    await page.reload();await ready();await lang('en');
    assert.deepEqual(errors,[]);
    assert.deepEqual(fs.readFileSync(disk[0]),a.buffer);
    assert.deepEqual(fs.readFileSync(disk[1]),b.buffer);
    console.log(JSON.stringify({...results,ok:true}));
  }finally{
    await browser.close();
    for(const item of disk){fs.unlinkSync(item);fs.rmdirSync(path.dirname(item))}
    fs.rmdirSync(folder);
  }
})().catch(error=>{console.error(error);process.exitCode=1});
