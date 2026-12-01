// KEBUN EMBUN — tiny static server for play-testing (not part of the entry).
// Run `node serve.ts`, then open http://localhost:8080 in desktop Chrome.

import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), 'game');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost:8080');
  let path = url.pathname === '/' ? '/index.html' : url.pathname;
  if (path.includes('..')) {
    res.writeHead(400);
    res.end('bad path');
    return;
  }
  const ext = path.slice(path.lastIndexOf('.'));
  try {
    const bytes = readFileSync(join(root, path));
    res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream' });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});

server.listen(8080, () => {
  console.log('KEBUN EMBUN at http://localhost:8080 (shots: ?shot=cover|water|orders|storm)');
});
