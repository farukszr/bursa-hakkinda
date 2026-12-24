// Siteyi kendi bilgisayarında görmek için: node onizle.mjs, sonra http://localhost:4321
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const KOK = resolve(import.meta.dirname, 'site');
const TUR = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json; charset=utf-8' };

createServer(async (istek, yanit) => {
  try {
    const yol = decodeURIComponent(new URL(istek.url, 'http://yerel').pathname);
    const dosya = resolve(KOK, `.${yol.endsWith('/') ? `${yol}index.html` : yol}`);
    if (!dosya.startsWith(KOK + sep)) throw new Error('site dışı');
    const icerik = await readFile(dosya);
    yanit.writeHead(200, { 'Content-Type': TUR[extname(dosya)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(icerik);
  } catch {
    yanit.writeHead(404, { 'Content-Type': TUR['.html'] }).end(await readFile(resolve(KOK, '404.html')).catch(() => 'Bulunamadı'));
  }
}).listen(4321, '127.0.0.1', () => console.log('http://localhost:4321'));
