const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const STATIC_FILES = {
  '/sitemap.xml': { file: 'sitemap.xml', type: 'application/xml' },
  '/robots.txt':  { file: 'robots.txt',  type: 'text/plain' },
  '/googled6fa72802e8d544a.html': { file: 'googled6fa72802e8d544a.html', type: 'text/html' },
};

const SECURITY_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'public, max-age=3600',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "form-action 'self' https://wa.me",
    "base-uri 'self'"
  ].join('; '),
};

const server = http.createServer((req, res) => {
  // Bloquear métodos no permitidos
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { 'Allow': 'GET, HEAD', ...SECURITY_HEADERS });
    res.end();
    return;
  }

  const staticFile = STATIC_FILES[req.url];
  if (staticFile) {
    fs.readFile(path.join(__dirname, staticFile.file), (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': staticFile.type,
        'Cache-Control': 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(data);
    });
    return;
  }

  const filePath = path.join(__dirname, 'index.html');
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain', 'X-Content-Type-Options': 'nosniff' });
      res.end('Servicio no disponible');
      return;
    }
    res.writeHead(200, SECURITY_HEADERS);
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('TesisMaestra corriendo en puerto ' + PORT);
});
