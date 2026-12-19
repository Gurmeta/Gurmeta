import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const ASSETS_DIR = path.join(__dirname, 'assets');
const README_PATH = path.join(__dirname, 'README.md');
const PORT = Number(process.env.PORT) || 3000;
// Loopback only by default. Set HOST=0.0.0.0 explicitly for container hosting.
const HOST = process.env.HOST || '127.0.0.1';
const ALLOW_README_WRITE = process.env.ALLOW_README_WRITE === 'true';
const MAX_BODY_BYTES = 150 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
};

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { status: 400 }));
      }
    });

    req.on('error', reject);
  });
}

async function serveSafeFile(res, baseDir, relativePath) {
  const resolved = path.resolve(baseDir, relativePath);
  if (!resolved.startsWith(baseDir + path.sep) && resolved !== baseDir) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(resolved);
    if (!stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = await fs.readFile(resolved);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ext === '.svg' ? 'no-cache' : 'no-store',
    });
    res.end(data);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    console.error('Error serving file:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    if (pathname === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (pathname === '/api/readme' && req.method === 'GET') {
      const content = await fs.readFile(README_PATH, 'utf-8');
      sendJson(res, 200, { content });
      return;
    }

    if (pathname === '/api/readme' && req.method === 'POST') {
      if (!ALLOW_README_WRITE) {
        sendJson(res, 403, { error: 'README writing is disabled. Start the server with ALLOW_README_WRITE=true.' });
        return;
      }
      const body = await readJsonBody(req);
      if (typeof body.content !== 'string' || body.content.trim().length === 0) {
        sendJson(res, 400, { error: 'README content must be a non-empty string.' });
        return;
      }
      await fs.writeFile(README_PATH, body.content, 'utf-8');
      sendJson(res, 200, { ok: true, bytes: Buffer.byteLength(body.content, 'utf-8') });
      return;
    }

    if (pathname === '/api/readme') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }

    if (pathname.startsWith('/assets/')) {
      const rel = pathname.slice('/assets/'.length);
      await serveSafeFile(res, ASSETS_DIR, rel);
      return;
    }

    if (pathname === '/README.md') {
      await serveSafeFile(res, __dirname, 'README.md');
      return;
    }

    if (pathname === '/' || pathname === '/index.html') {
      await serveSafeFile(res, PUBLIC_DIR, 'index.html');
      return;
    }

    const cleanRel = pathname.replace(/^\/+/, '');
    await serveSafeFile(res, PUBLIC_DIR, cleanRel);
  } catch (err) {
    const status = err && typeof err.status === 'number' ? err.status : 500;
    if (status >= 500) {
      console.error('Server error:', err);
    }
    sendJson(res, status, { error: status === 500 ? 'Internal Server Error' : err.message });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Server listening at http://${HOST}:${PORT}`);
});
