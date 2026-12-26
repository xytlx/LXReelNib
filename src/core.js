'use strict';
const Reel = (() => {
  const pad = n => String(n).padStart(2,'0');
  function time(seconds, precise=false) {
    const ticks = Math.floor(Math.max(0, seconds)*100 + 1e-7);
    const hours = Math.floor(ticks/360000);
    return (hours ? hours+':' : '') + pad(Math.floor(ticks/6000)%60) + ':' +
      pad(Math.floor(ticks/100)%60) + (precise ? '.'+pad(ticks%100) : '');
  }

  // Hash ordered fixed-size chunks, then hash their concatenated digests.
  // Never use a filename, date, duration or sampled region as identity.
  async function identity(file) {
    if (!file.size) throw new Error('Empty recording');
    const chunk = 4*1024*1024;
    const hashes = new Uint8Array(32*Math.ceil(file.size/chunk));
    const digest = async bytes => new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    for (let offset=0; offset<file.size; offset+=chunk) {
      const part = await file.slice(offset,offset+chunk).arrayBuffer();
      hashes.set(await digest(part),32*(offset/chunk));
    }
    return Array.from(await digest(hashes), x=>x.toString(16).padStart(2,'0')).join('');
  }

  function restore(raw,duration) {
    const data = JSON.parse(raw);
    if (!data || !Number.isFinite(data.pos) || !Array.isArray(data.marks))
      throw new Error('Invalid position or list');
    const marks = data.marks.map(({at,tag,text})=>{
      if (!Number.isFinite(at) || at<0 || at>duration+.01 ||
          typeof tag!=='string' || tag.length>40 || typeof text!=='string' || text.length>500)
        throw new Error('Invalid bookmark');
      return {at,tag,text};
    });
    return {pos:Math.min(duration,Math.max(data.pos,0)),marks};
  }

  const ordered = track => track.marks.slice().sort((a,b)=>a.at-b.at);
  function cell(value) {
    const risky = /^[\s\u0000-\u001f]*[=+@－\-＝＋＠\t\r\n]/u.test(value);
    return '"' + (risky ? "'" : '') + value.replaceAll('"','""') + '"';
  }
  function csv(tracks,labels) {
    const rows = [[labels.file,labels.id,labels.time,labels.tag,labels.note]];
    for (const track of tracks) for (const m of ordered(track))
      rows.push([track.name,track.id,time(m.at,true),m.tag,m.text]);
    return '\uFEFF' + rows.map(r=>r.map(cell).join(',')).join('\r\n') + '\r\n';
  }

  // Encode user punctuation as character references before Markdown parsing.
  const plain = s => s.replace(/[!-/:-@[-\x60{-~]/g,c=>'&#'+c.charCodeAt(0)+';')
    .replace(/\r\n?|\n/g,'  \n    ');
  function markdown(tracks,labels) {
    return tracks.map(track=>{
      const lines = ['## '+plain(track.name),labels.id+' \u00b7 '+track.id];
      for (const m of ordered(track)) {
        lines.push('- **'+time(m.at,true)+'**'+(m.tag?' · '+plain(m.tag):'')+
          (m.text?'  \n    '+plain(m.text):''));
      }
      return lines.join('\n\n');
    }).join('\n\n')+'\n';
  }
  return {time,identity,restore,csv,markdown};
})();
if (typeof module!=='undefined') module.exports=Reel;
