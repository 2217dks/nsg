const http = require('http');
const fs = require('fs');
const path = require('path');

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.wasm': 'application/wasm',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.data': 'application/octet-stream'
};

http.createServer((req, res) => {
  let filePath = '.' + (req.url === '/' ? '/index.html' : req.url.split('?')[0]);
  const headers = {};

  const suffix = filePath.endsWith('.gz') ? '.gz' : filePath.endsWith('.br') ? '.br' : null;
  const enc = suffix === '.gz' ? 'gzip' : suffix === '.br' ? 'br' : null;
  const baseExt = suffix ? path.extname(filePath.slice(0, -suffix.length)) : path.extname(filePath);
  headers['Content-Type'] = mimeTypes[baseExt] || 'application/octet-stream';
  if (enc) headers['Content-Encoding'] = enc;

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Length': 9 });
      res.end('Not found');
    } else {
      // Content-Length: the Unity loader warns without it, and chunked + Content-Encoding is
      // handled poorly by browsers.
      headers['Content-Length'] = content.length;
      res.writeHead(200, headers);
      res.end(content);
    }
  });
}).listen(Number(process.env.PORT || 8080), () => console.log(`Game running at http://0.0.0.0:${process.env.PORT || 8080}`));
