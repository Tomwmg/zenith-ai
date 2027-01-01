'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');

const win = process.platform === 'win32';
const script = win ? 'zenith.ps1' : 'zenith';
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'zenith 中文路径 '));
  t.after(() => fs.rmSync(root, {recursive:true, force:true}));
  for (const dir of ['scripts','cli','tools']) fs.mkdirSync(path.join(root,dir));
  const entry = path.join(root,'scripts',script);
  fs.copyFileSync(path.join(__dirname,'..','scripts',script),entry);
  fs.writeFileSync(path.join(root,'cli','game.cjs'),
    "console.log(JSON.stringify({args:process.argv.slice(2),json:JSON.parse(require('node:fs').readFileSync(0,'utf8'))}))");
  fs.writeFileSync(path.join(root,'server.cjs'), "console.log(JSON.stringify(process.argv.slice(2)))");
  const env = {...process.env,ZENITH_OFFLINE:'1',ZENITH_HOME:path.join(root,'private')};
  // A Node downloaded for the real project need not be on PATH during tests.
  const key = Object.keys(env).find(k => k.toUpperCase()==='PATH') || 'PATH';
  env[key] = path.dirname(process.execPath)+path.delimiter+env[key];
  const command = win ? 'powershell.exe' : '/bin/sh';
  const prefix = win ? ['-NoLogo','-NoProfile','-NonInteractive','-File',entry] : [entry];
  const run = (args,input='',override={}) => spawnSync(command, [...prefix,...args],
    {encoding:'utf8', cwd:os.tmpdir(), env:{...env,...override}, input, timeout:15000});
  return {root,run};
}

test('bootstrap reuses PATH, preserves Unicode stdin, resolves project paths and forwards panel/node arguments', t => {
  const {root,run} = fixture(t);
  const payload = {name:'小舟 一号'};
  const args = ['init','--stdin'];
  const result = run(args,JSON.stringify(payload));
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(JSON.parse(result.stdout),{args,json:payload});
  assert.deepEqual(JSON.parse(run(['panel','--no-open']).stdout),['--no-open']);
  assert.equal(run(['node','--version']).stdout.trim(),process.version);
  assert.equal(fs.existsSync(path.join(root,'.runtime')),false);
});

test('bootstrap fails closed offline, on a linked runtime or on a bad download', {
  skip: !['darwin','linux'].includes(process.platform) || !['x64','arm64'].includes(process.arch)
}, t => {
  const {root,run} = fixture(t);
  const bin = path.join(root,'tools');
  const cache = path.join(root,'.runtime');
  const put = (name,body) => fs.writeFileSync(path.join(bin,name),'#!/bin/sh\n'+body+'\n',{mode:0o700});
  // No test can make an outbound request or invoke an actual global package manager.
  put('node','exit 1');
  put('curl','while [ "$1" != "-o" ]; do shift; done; printf invalid > "$2"');
  const opts={PATH:bin+':/usr/bin:/bin'};
  const cold=run(['awaken'],'',opts);
  assert.equal(cold.status,1);
  assert.match(cold.stderr,/已禁止下载|暂无自动下载包/);
  if (/暂无自动下载包/.test(cold.stderr)) return;
  assert.equal(fs.existsSync(cache),false);
  fs.symlinkSync(path.join(root,'private'),cache);
  const linked=run(['awaken'],'',opts);
  assert.match(linked.stderr,/含链接/);
  fs.unlinkSync(cache);
  const corrupt=run(['awaken'],'',{...opts,ZENITH_OFFLINE:'0'});
  assert.equal(corrupt.status,1);
  assert.match(corrupt.stderr,/下载包校验失败/);
  const [target]=fs.readdirSync(cache);
  assert.deepEqual(fs.readdirSync(path.join(cache,target)),[]);
  const marker=path.join(root,'marker');
  fs.writeFileSync(path.join(cache,target,'node'),'#!/bin/sh\n: >"'+marker+'"\n',{mode:0o700});
  const tampered=run(['awaken'],'',opts);
  assert.equal(tampered.status,1);
  assert.match(tampered.stderr,/缓存未通过/);
  assert.equal(fs.existsSync(marker),false);
});

test('interrupted portable download tries resume before a clean retry and still validates the archive', {
  skip: !['darwin','linux'].includes(process.platform) || !['x64','arm64'].includes(process.arch)
}, t => {
  const {root,run}=fixture(t);
  const dir=path.join(root,'tools');
  const marker=path.join(dir,'attempts');
  fs.writeFileSync(path.join(dir,'node'),'#!/bin/sh\nexit 1\n',{mode:0o700});
  fs.writeFileSync(path.join(dir,'curl'),`#!/bin/sh
resume=no
while [ "$1" != "-o" ]; do
  if [ "$1" = "-C" ]; then resume=yes; fi
  shift
done
echo "$resume" >> "$ATTEMPTS"
case "$(wc -l < "$ATTEMPTS" | tr -d ' ')" in
  1) printf incomplete > "$2"; exit 92 ;;
  2) test -s "$2" || exit 90; exit 33 ;;
  3) test ! -f "$2" || exit 91; printf bad > "$2" ;;
esac
`,{mode:0o700});
  const ret=run(['awaken'],'',{ATTEMPTS:marker,PATH:dir+':/usr/bin:/bin',ZENITH_OFFLINE:'0'});
  if (/暂无自动下载包/.test(ret.stderr)) return;
  assert.equal(ret.status,1);
  assert.match(ret.stderr,/校验失败/);
  assert.equal(fs.readFileSync(marker,'utf8'),'no\nyes\nno\n');
  assert.equal(fs.existsSync(path.join(root,'.local')),false);
});
