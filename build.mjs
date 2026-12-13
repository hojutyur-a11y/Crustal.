import fs from 'node:fs';
const r=p=>fs.readFileSync(p,'utf8');
const js=['engine/Piece','engine/Placement','engine/PieceGenerator','engine/Board','engine/Combo','engine/Hint','engine/GameEngine','systems/Storage','systems/Session','systems/Progress','systems/Audio','systems/Quality','systems/InputMon','ui/Anim','ui/Crystal3D','ui/Icons','ui/Fx','main'].map(f=>r(`src/${f}.js`).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n');
const loc=['en','ar','fr'].map(l=>`const ${l}=${r(`src/locales/${l}.json`).trim()};`).join('');
fs.mkdirSync('dist',{recursive:true});
const mime={jpg:'jpeg',png:'png'};
const cache={};const data=f=>cache[f]||(cache[f]=`data:image/${mime[f.split('.').pop()]};base64,`+fs.readFileSync('assets/'+f).toString('base64'));
// Inline an asset only where it is really used (url(...) / src="..."), never inside comments: avoids embedding big images twice.
const html=r('index.html').replace(/(url\(|src=")assets\/([\w.-]+)/g,(m,p,f)=>p+data(f)).replace('<link rel="manifest" href="manifest.webmanifest">','').replace('<script type="module" src="src/main.js"></script>',()=>`<script>${loc}\n${js}</script>`);
fs.writeFileSync('dist/index.html',html);
console.log('built dist/index.html');
