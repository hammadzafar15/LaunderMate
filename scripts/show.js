// Prints a design screen's markup compactly (long path data shortened) for porting.
const fs=require('fs');const f=process.argv[2];
let h=fs.readFileSync('design/extract/screens/'+f+'.html','utf8');
const helm=h.indexOf('</helmet>');const styles=(h.slice(0,helm).match(/<style>(?![\s\S]*?@font-face)[\s\S]*?<\/style>/g)||[]).filter(s=>!s.includes('@font-face'));
h=h.slice(helm+9, h.indexOf('</x-dc>'));
h=h.replace(/ d="[^"]{40,}"/g,' d="…"').replace(/data:[^"]{60,}/g,'DATA').replace(/sc-camel-view-box/g,'viewBox');
console.log(styles.join('\n'));console.log(h);
