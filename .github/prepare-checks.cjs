// Pages omits .github. Keep generators, experiments and snapshots out of the web root.
// Run once in a clean checkout before invoking the existing node scripts/* commands.
const fs = require('node:fs');
const path = require('node:path');
const target = path.join(__dirname, '..', 'scripts');
if (fs.existsSync(target)) throw Error('Refusing to overwrite an existing scripts directory');
fs.cpSync(path.join(__dirname, 'site-checks'), target, {recursive:true, errorOnExist:true, force:false});
