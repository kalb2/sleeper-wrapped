#!/usr/bin/env node
/**
 * Local dev server: static files from public/ + Vercel-style api/*.js handlers.
 * Use when `vercel dev` is unavailable (no Vercel login).
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const port = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function createResAdapter(serverRes) {
  return {
    statusCode: 200,
    _headers: {},
    setHeader(k, v) {
      this._headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(obj) {
      sendJson(serverRes, this.statusCode, obj);
    },
    send(body) {
      serverRes.writeHead(this.statusCode, this._headers);
      serverRes.end(body);
    },
  };
}

async function loadHandler(rel) {
  const mod = await import(pathToFileURL(path.join(root, rel)).href);
  return mod.default;
}

const sleeperHandler = await loadHandler('api/sleeper.js');
const injuriesHandler = await loadHandler('api/injuries.js');

function parseQuery(url) {
  const u = new URL(url, 'http://localhost');
  return Object.fromEntries(u.searchParams.entries());
}

function serveStatic(req, res) {
  let reqPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.normalize(path.join(publicDir, reqPath));
  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/api/sleeper') {
      const adapter = createResAdapter(res);
      await sleeperHandler({ method: req.method, query: parseQuery(req.url) }, adapter);
      return;
    }
    if (pathname === '/api/injuries') {
      const adapter = createResAdapter(res);
      await injuriesHandler({ method: req.method, query: parseQuery(req.url) }, adapter);
      return;
    }
    if (req.method === 'GET') {
      serveStatic(req, res);
      return;
    }
    res.writeHead(405);
    res.end('Method not allowed');
  } catch (e) {
    console.error(e);
    sendJson(res, 500, { error: String(e?.message || e) });
  }
});

server.listen(port, () => {
  console.log(`Sleeper Wrapped dev server → http://localhost:${port}`);
});