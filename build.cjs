const fs=require('node:fs');
const path=require('node:path');
function build(){
  const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8').replace(/\r\n/g,'\n').trim();
  const icon=read('icon.svg');
  const parts={icon,license:read('LICENSE'),favicon:'data:image/svg+xml,'+encodeURIComponent(icon),
    style:read('src/style.css'),messages:read('src/messages.json'),core:read('src/core.js'),app:read('src/app.js')};
  return require('./workspace.cjs')(read('src/page.html').replace(/\{\{(\w+)\}\}/g,(_,key)=>{
    if(!parts[key])throw Error('Unknown template key '+key);
    return parts[key];
  })+'\n');
}
module.exports=build;
if(require.main===module)fs.writeFileSync(path.join(__dirname,'LXReelNib.html'),build());
