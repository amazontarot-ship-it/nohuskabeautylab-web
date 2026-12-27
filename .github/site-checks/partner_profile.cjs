'use strict';
const fs = require('node:fs'), path = require('node:path');
const page = 'nohuska-partners.html';
const absolute = 'https://nohuska.com/' + page;
function format(file, html) {
  if (!html.includes('data-nav')) return html;
  const href = html.includes('href="/formacion.html"') ? '/'+page : page;
  const link = '<a href="'+href+'"'+(file===page?' aria-current="page"':'')+'>Nohuska Partners</a>';
  const update = (section, footer) => {
    if(section.includes('href="'+href+'"')) return section;
    const updated=footer
      ? section.replace(/<li><a href="\/?formacion\.html"[^>]*>Formación<\/a><\/li>/,s=>s+'<li>'+link+'</li>')
      : section.replace(/<a href="\/?formacion\.html"[^>]*>Formación<\/a>/,s=>s+link);
    if(section===updated) throw Error('Navegación desconocida: '+file);
    return updated;
  };
  return html.replace(/<nav [^>]*data-nav[^]*?<\/nav>/,s=>update(s,false))
    .replace(/<footer class="footer">[^]*?<\/footer>/,s=>update(s,true));
}
function sitemap(xml) {
  if(xml.includes(absolute)) return xml;
  return xml.replace('</urlset>', '<url><loc>'+absolute+'</loc><lastmod>2026-12-15</lastmod></url>\n</urlset>');
}
module.exports={format,sitemap};
if(require.main===module) {
  const root=path.join(__dirname,'..');
  function apply(file, transform) {
    const target=path.join(root,file), before=fs.readFileSync(target,'utf8'), after=transform(before);
    if(before!==after) fs.writeFileSync(target,after);
  }
  for(const dir of ['','tratamientos','guias','pecas']){
    for(const n of fs.readdirSync(path.join(root,dir)).filter(x=>x.endsWith('.html'))){
      const f=path.posix.join(dir,n);
      apply(f,html=>format(f,html));
    }
  }
  apply('sitemap.xml',sitemap);
}
