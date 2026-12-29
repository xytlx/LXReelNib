const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const load = () => {
  const file = path.join(__dirname,'../src/core.js');
  assert.ok(fs.existsSync(file),'Missing notebook engine');
  return require(file);
};
test('time displays real minutes, fractions and long sessions',()=>{
  const {time}=load();
  assert.equal(time(65.124,true),'01:05.12');
  assert.equal(time(3600),'1:00:00');
  assert.equal(time(0),'00:00');
  assert.equal(time(59.999,true),'00:59.99');
});
test('content identity includes middle bytes across chunks, excludes file names',async()=>{
  const {identity}=load();
  const data=new Uint8Array(9*1024*1024);
  const first=await identity(new File([data],'a.wav'));
  assert.equal(first,await identity(new File([data],'b.wav')));
  data[5*1024*1024]=1;
  assert.notEqual(first,await identity(new File([data],'a.wav')));
  await assert.rejects(identity(new Blob()));
});
test('reject damaged snapshots without silently accepting malformed records',()=>{
  const {restore}=load();
  const m={at:2.3,tag:'标签',text:'Hello'};
  assert.deepEqual(restore(JSON.stringify({pos:21,marks:[m]}),20),{pos:20,marks:[m]});
  for(const bad of ['{', 'null','{"marks":[]}', JSON.stringify({pos:1,marks:[{...m,text:8}]}),
    JSON.stringify({pos:1,marks:[{...m,at:-1}]}),JSON.stringify({pos:1,marks:[{...m,tag:'a'.repeat(41)}]})])
    assert.throws(()=>restore(bad,20));
});
const sample=[{name:'=X,"音".wav',id:'9'.repeat(64),marks:[
  {at:12,tag:'\t +1',text:'<img src=x> **[link](https://example.invalid)**'},
  {at:1.25,tag:'A "B"',text:'=1+1\nnext, line'}]}];
const labels={file:'File',id:'ID',time:'Time',tag:'Tag',note:'Note'};
test('CSV quotes every column, neutralizes formula prefixes and preserves multiline text',()=>{
  const {csv}=load();
  const out=csv(sample,labels);
  assert.ok(out.startsWith('\uFEFF"File","ID","Time","Tag","Note"\r\n'));
  assert.ok(out.includes('"\'=X,""音"".wav"'));
  assert.ok(out.includes('"00:01.25","A ""B""","\'=1+1\nnext, line"'));
  assert.ok(out.includes('"\'\t +1"'));
  for(const lead of ['@','-','+','=','\r','\n','\t','＋','＝','＠','－',' \uFEFF='])
    assert.ok(csv([{...sample[0],name:lead+'1'}],labels).includes("\"'"+lead+'1"'));
});
test('Markdown keeps untrusted HTML, links and headings inert and orders by time',()=>{
  const {markdown}=load();
  const out=markdown(sample,labels);
  assert.doesNotMatch(out,/<img|\]\(https/);
  assert.ok(out.indexOf('00:01.25')>=0 && out.indexOf('00:01.25')<out.indexOf('00:12.00'));
  assert.equal(sample[0].marks[0].at,12);
});
test('two dictionaries have identical keys and placeholders',()=>{
  const {en,...rest}=require('../src/messages.json');
  assert.deepEqual(Object.keys(rest),['zh-CN']);
  const zh=rest['zh-CN'];
  assert.deepEqual(Object.keys(zh).sort(),Object.keys(en).sort());
  for(const k in en){
    assert.ok(en[k] && zh[k]);
    assert.deepEqual(en[k].match(/\{\w+\}/g),zh[k].match(/\{\w+\}/g),k);
  }
});
test('built page is reproducible with exact source icon and no remote dependencies',()=>{
  const root=path.resolve(__dirname,'..');
  const html=fs.readFileSync(path.join(root,'LXReelNib.html'),'utf8');
  assert.ok(html.includes('MIT License') && html.includes('LXReelNib 0.1.1'));
  assert.ok(html.includes(fs.readFileSync(path.join(root,'icon.svg'),'utf8').trim()));
  assert.doesNotMatch(html,/<(?:script|link|iframe|img)[^>]+(?:src|href)=["']https?:/i);
  assert.equal(require('../build.cjs')(),html);
});
