const { TwaManifest, TwaGenerator, ConsoleLog } = require('@bubblewrap/core');
const m = new TwaManifest(require(process.argv[2]));
new TwaGenerator().createTwaProject('/tmp/app', m, new ConsoleLog('generar')).then(() => console.log('proyecto listo'), e => { console.error(e); process.exit(1); });
