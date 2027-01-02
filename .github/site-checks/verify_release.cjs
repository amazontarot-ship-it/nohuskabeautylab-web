'use strict';
// Rebuild the static export from its immutable input. The older checks assert exact
// equality to that input, so run those there as well as current contracts on this tree.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const run=(cwd,...a)=>require('node:child_process').execFileSync(process.execPath,a,{cwd,stdio:'inherit'});
const root=path.resolve(__dirname,'..'),base=path.resolve(process.argv[2]),out=path.join(base,'../lash-export');
assert.notEqual(root,base);
assert.equal(require('node:child_process').execFileSync('git',['rev-parse','HEAD'],{cwd:base,encoding:'utf8'}).trim(),'0d30c675253eedb7422961a8d2a97af3aa95d8cf');
assert.equal(path.basename(base),'base');
for(const n of ['lash_languages','lash_copy','lash_tracking','build_lash_phase3','brow_routes']){
 const f='scripts/'+n+'.cjs';
 fs.copyFileSync(path.join(root,f),path.join(base,f));
}
run(base,'scripts/build_lash_phase3.cjs');
require('./build_pmu.cjs').build(out,out);
require('./granollers_mirada.cjs').build(out,out);
const original=fs.mkdtempSync(path.join(base,'../antes-de-pecas-'));
fs.cpSync(out,original,{recursive:true});
require('./build_freckles.cjs').build(original,out);
require('./build_phase8.cjs').build(out,out);
require('./build_phase9.cjs').build(out,out);
require('./build_phase10.cjs').build(out,out);
require('./review_links.cjs').build(out);
require('./diamond.cjs').build(out);
require('./build_phase11.cjs').build(out);
// Verify the price-only transition before adding local discovery links.
run(root,'scripts/check_phase11.cjs',out);
require('./dominio_2027.cjs').build(out);
run(root,'scripts/check_dominio_2027.cjs',out);
require('./elite_2027.cjs').build(out);
run(root,'scripts/check_elite_2027.cjs',out);
require('./geo_bcn_2027.cjs').build(out);
run(root,'scripts/check_geo_bcn_2027.cjs',out);
require('./omega.cjs').build(out);
run(root,'scripts/check_omega.cjs',out);
require('./brow_menu.cjs').build(out);
require('./booking_barcelona.cjs').build(out);
require('./brow_local.cjs').build(out);
require('./lash_local.cjs').build(out);
require('./hiperrealismo.cjs').build(out);
require('./nano_granollers.cjs').build(out,root);
require('./signature_granollers.cjs').build(out);
require('./skin_granollers.cjs').build(out);
require('./centro_granollers.cjs').build(out);
require('./reserva_mapa_granollers.cjs').build(out);
require('./mirada_directa.cjs').build(out);
require('./test_mirada_directa.cjs');
require('./test_reserva_mapa.cjs');
const files=fs.readdirSync(out,{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>fs.statSync(path.join(out,f)).isFile());
assert.equal(files.length,294);
for(const f of files){
 const expected=fs.readFileSync(path.join(out,f)),actual=fs.readFileSync(path.join(root,f));
 const normalize=b=>b.toString().replace(/\r/g,'');
 assert(expected.equals(actual)||(/\.(html|css|js|xml|txt|svg)$/.test(f)&&normalize(expected)===normalize(actual)),f);
}
console.log('PASS: public release reproduced',files.length);
