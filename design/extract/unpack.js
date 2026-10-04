// Unpacks a Claude Design HTML export: board -> pages -> standalone screen HTML + screen text.
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const src=process.argv[2];
function block(html,type){const s='<script type="__bundler/'+type+'">';const i=html.indexOf(s);if(i<0)return null;return html.slice(i+s.length,html.indexOf('</script>',i));}
function decode(e){let b=Buffer.from(e.data,'base64');return e.compressed?zlib.gunzipSync(b):b;}
const root=fs.readFileSync(src,'utf8');
const man=JSON.parse(block(root,'manifest'));const board=JSON.parse(block(root,'template'));
fs.writeFileSync(path.join(__dirname,'board.html'),board);
const outDir=path.join(__dirname,'screens');fs.mkdirSync(outDir,{recursive:true});
const re=/src="about:blank#([0-9a-f-]+)" title="([^"]*)"[^>]*?width="?(\d+)"?[^>]*?height="?(\d+)/g;
const seen={},index=[];let m,texts='';
while((m=re.exec(board))){
  const [,id,raw,w,h]=m;const title=raw.replace(/&amp;/g,'&');
  const page=decode(man[id]).toString('utf8');
  const pm=JSON.parse(block(page,'manifest')||'{}');let tpl=JSON.parse(block(page,'template'));
  const ext=JSON.parse(block(page,'ext_resources')||'[]');
  for(const [uid,e] of Object.entries(pm)){const b=decode(e);const extRes=ext.find(x=>x.uuid===uid);
    // keep CDN scripts as remote URLs, inline everything else
    tpl=tpl.split(uid).join(extRes&&/^https?:/.test(extRes.id)?extRes.id:'data:'+e.mime+';base64,'+b.toString('base64'));}
  let slug=title.replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase();
  seen[slug]=(seen[slug]||0)+1;if(seen[slug]>1)slug+='-v'+seen[slug];
  fs.writeFileSync(path.join(outDir,slug+'.html'),tpl);
  const body=tpl.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<svg[\s\S]*?<\/svg>/g,' ');
  texts+='=== '+slug+'  ('+title+', '+w+'x'+h+')\n'+body.replace(/<[^>]+>/g,'|').replace(/\s*\|[\s|]*/g,' | ').replace(/\s+/g,' ').trim()+'\n\n';
  index.push(slug+'\t'+w+'x'+h+'\t'+title);
}
fs.writeFileSync(path.join(__dirname,'screens_text.txt'),texts);
fs.writeFileSync(path.join(__dirname,'index.txt'),index.join('\n'));
console.log(index.length+' screens');console.log(index.join('\n'));
