'use strict';
// No package install, bundler or network. Only named modules and art enter the page.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, 'src', name), 'utf8');
const sections = [
  'scene','core','archive','player','attrs29','assess','quest','honor','spirit',
  'compass','reference','motion','ki','ki-panels','forms','evolution','flow',
  'portrait','standing29','demo-cards','rank','power','baseline','results','daybook','polish',
  'linkui','savelink','shell23','journey23','life23','ability23','hud23','quest24',
  'training24','quest25','progress25','nav25','home26','daily28','boot'
];
const art = ['hero','xiaolan','dawn','dawn2','town','town2','realm1','realm2','realm3','realm4','realm5'];
function sources(list, ext) {
  return list.map(name => 'game/' + name + '.' + ext)
    .filter(name => fs.existsSync(path.join(root, 'src', name))).map(read);
}
function build({inline=false, connected=false}={}) {
  const paths = Object.fromEntries(art.map(key => {
    const file = 'src/art/' + key + '.webp';
    const bytes = fs.readFileSync(path.join(root, file));
    return [key, inline ? bytes.toString('base64') : file];
  }));
  const library = {attrs:JSON.parse(read('attributes.json')), skills:JSON.parse(read('skill-data.json'))};
  // Legacy saves refer to these IDs by position. A reordered skill silently
  // changes the meaning of an old assessment, even when the JSON is valid.
  const expected=['游泳','驾驶','攀岩'];
  if (!Array.isArray(library.skills) || library.skills.length !== expected.length ||
      library.skills.some((x,i)=>x?.name!==expected[i] || !Array.isArray(x.levels) ||
        x.levels.length!==7 || !Array.isArray(x.rules) ||
        x.levels.some(level=>!Array.isArray(level?.items)||!level.items.length))) {
    throw Error('src/skill-data.json 需要按游泳、驾驶、攀岩的顺序保留三项七阶技能。新增技能与旧存档兼容要求见 CONTRIBUTING.md。');
  }
  const script = [
    'window.zizaiLocal = ' + connected,
    'window.legacyEngine=(()=>{' + read('runtime/engine.js') + '\nreturn {assemble,diffBase}})()',
    ...sources(sections,'js')
  ].join('\n;\n');
  const repl = {
    assets: inline?'':art.map(key => '--'+key+':url("'+paths[key]+'");').join(''),
    style: [read('art/style.css'), ...sources(['common',...sections],'css')].join('\n'),
    script, lib:JSON.stringify(library).replaceAll('<','\\u003c'),
    emblem:read('art/emblem.svg'), icons:read('art/icons.svg')+sources(['ki-icons'],'svg').join(''),
  };
  let page = read('game/page.html')
    .replace(/<link rel="icon"[^>]+>/, () => '<link rel="icon" href="data:image/svg+xml;base64,'+Buffer.from(repl.emblem).toString('base64')+'">')
    .replace(/@@(\w+)@@/g, (s,key) => repl[key] ?? s)
    .replace(/@@i:(\w+)@@/g,'<svg class="icon i-$1" aria-hidden="true"><use href="#$1"/></svg>')
    .replace(/@@ki:(\w+)@@/g,'<svg class="ki-icon k-$1" aria-hidden="true"><use href="#ki-$1"/></svg>');
  if (inline) {
    const inject = function(images){
      for(const [name, data] of Object.entries(images)){
        const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([bytes], {type:'image/webp'}));
        document.documentElement.style.setProperty('--'+name, 'url("'+url+'")');
      }
    };
    page = page.replace('</head>',()=>'<script>('+inject+')('+JSON.stringify(paths)+');</script></head>');
  }
  if (page.includes('@@')) throw Error('Unresolved page template field');
  return page;
}
module.exports = {build,art};
if (require.main === module) {
  const inline=process.argv.includes('--standalone');
  const target=inline?'dist/zenith-ai.html':'index.html';
  const html=build({inline});
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(path.join(root,target),'utf8') !== html) throw Error('请运行 node scripts/build.cjs 更新页面');
  } else {
    fs.mkdirSync(path.dirname(path.join(root,target)),{recursive:true});
    fs.writeFileSync(path.join(root,target),html);
  }
  console.log(target, Buffer.byteLength(html), 'bytes');
}
