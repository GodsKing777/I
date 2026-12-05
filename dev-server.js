'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { createChatApp } = require('./lib/chat');

const ROOT = path.resolve(__dirname);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8'
};

function safeFile(urlPath) {
  let pathname = urlPath.split('?')[0];
  try { pathname = decodeURIComponent(pathname); } catch (_) { return null; }
  if (pathname === '/') pathname = '/index.html';
  const parts = pathname.split('/');
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].startsWith('.')) return null;
  }
  const file = path.resolve(ROOT, '.' + pathname);
  if (file !== ROOT && file.indexOf(ROOT + path.sep) !== 0) return null;
  return file;
}

function createServer(options) {
  const app = createChatApp(options || { env: process.env });
  const server = http.createServer((req, res) => {
    const host = req.headers.host || '127.0.0.1';
    let url;
    try { url = new URL(req.url, 'http://' + host); } catch (_) {
      res.statusCode = 400;
      res.end();
      return;
    }
    if (url.pathname === '/api/chat') {
      app.vercel(req, res).catch(() => {
        console.error('chat failed');
        if (!res.writableEnded) {
          res.statusCode = 503;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify({
            ok: false,
            reply: 'The line did not go through. Try again in a little while.'
          }));
        }
      });
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.end();
      return;
    }
    const file = safeFile(url.pathname);
    if (!file) {
      res.statusCode = 404;
      res.end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.statusCode = err.code === 'ENOENT' ? 404 : 500;
        res.end();
        return;
      }
      res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
      res.setHeader('Cache-Control', 'no-cache');
      if (req.method === 'HEAD') res.end();
      else res.end(data);
    });
  });
  server.on('clientError', (_err, socket) => {
    if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
  });
  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8787;
  const server = createServer({ env: process.env });
  server.listen(port, '127.0.0.1', () => {
    console.log('I listening on http://127.0.0.1:' + port);
  });
}

module.exports = { createServer: createServer };
