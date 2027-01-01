#!/usr/bin/env node
'use strict';
const http = require('node:http');
const {randomBytes} = require('node:crypto');
const {spawn} = require('node:child_process');
const {build} = require('./scripts/build.cjs');
const {readArt} = require('./scripts/appearance.cjs');
const {readBook, commitBook, removeBook, StoreError} = require('./cli/store.cjs');

function serve() {
  const key = randomBytes(24).toString('hex');
  const page = build({inline:true, connected:true});
  const server = http.createServer(async (req, res) => {
    const host = '127.0.0.1:' + server.address().port;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', [
      "default-src 'none'", "script-src 'unsafe-inline'", "style-src 'unsafe-inline'",
      "img-src data: blob:", "connect-src 'self'", "frame-ancestors 'none'",
      "base-uri 'none'", "form-action 'none'"
    ].join('; '));
    function json(status, data) {
      res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(data));
    }
    if (req.headers.host !== host) return json(403, {message:'仅可通过本机启动地址访问'});
    if (req.url === '/' && req.method === 'GET') {
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
      return res.end(page);
    }
    // No static directory serving. Neither source files nor saves are downloadable.
    if (req.url !== '/book' || req.method !== 'POST') return json(404, {message:'没有该页面'});
    if (req.headers.origin !== 'http://' + host ||
        req.headers['x-zizai-session'] !== key ||
        req.headers['content-type'] !== 'application/json')
      return json(403, {message:'请从本次启动的完整地址重新打开。'});
    try {
      const chunks = [];
      let bytes = 0;
      for await (const part of req) {
        bytes += part.length;
        if (bytes > 13 * 1024 * 1024) return json(413, {message:'内容过大，请先导出备份'});
        chunks.push(part);
      }
      const q = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)));
      if (q?.action === 'appearance') {
        const current = readBook();
        if (!current || current.cur.id !== q.id) return json(409,{message:'请刷新当前档案。'});
        return json(200,{art:readArt(current,true)});
      }
      if (q?.action === 'read') {
        const book = readBook();
        if (book && book.stamp === q.base) return json(200, {unchanged:true});
        return json(200, {book});
      }
      if (q?.action === 'write') {
        const saved = commitBook(q.base, q.book);
        return json(200, {stamp:saved.stamp});
      }
      if (q?.action === 'remove') return json(200, {removed:removeBook(q.base)});
      json(400, {message:'未知操作'});
    } catch (e) {
      if (e instanceof StoreError) return json(e.status, {message:e.message});
      json(400, {message:'未完成操作，请核对输入并重读当前档案。'});
    }
  });
  return new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',()=>{
      const url = 'http://127.0.0.1:' + server.address().port + '/#' + key;
      resolve({server,url});
    });
  });
}
module.exports = {serve};
if (require.main === module) {
  serve().then(({url})=>{
    console.log('自在极意 · 本机共享档\n请保留此窗口。按 Ctrl+C 停止。仅在本机使用，勿分享完整地址。\n'+url);
    if (process.argv.includes('--no-open')) return;
    const exe = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'rundll32.exe' : 'xdg-open';
    const args = process.platform === 'win32' ? ['url.dll,FileProtocolHandler',url] : [url];
    const child = spawn(exe,args,{stdio:'ignore',detached:true});
    child.on('error',()=>console.log('请用浏览器打开上面的地址。'));
    child.unref();
  }).catch(()=>{console.error('无法启动本机服务，请检查 Node.js 版本和项目文件。');process.exitCode=1;});
}
