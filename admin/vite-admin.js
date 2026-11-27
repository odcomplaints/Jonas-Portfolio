import { createHash, randomUUID } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { validateProjectRecords } from '../src/content/validate-project-settings.js';

const hash = (data) => createHash('sha256').update(data).digest('hex');
const loopback = (address) => address === '::1' || address === '127.0.0.1' || address === '::ffff:127.0.0.1';

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('Die Anfrage ist zu groß.'));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function imageExtension(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png';
  if (buffer.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return 'jpg';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return '';
}

export default function localAdmin() {
  return {
    name: 'local-project-admin',
    apply: 'serve',
    configureServer(server) {
      const settingsPath = path.resolve(server.config.root, 'src', 'content', 'project-settings.json');
      const mediaDir = path.resolve(server.config.root, 'public', 'admin-media');
      let writing = false;
      server.middlewares.use('/__admin', async (req, res) => {
        const respond = (status, data) => {
          res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
          res.end(JSON.stringify(data));
        };
        const host = req.headers.host;
        const origin = req.headers.origin;
        if (!loopback(req.socket.remoteAddress) || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host || '') ||
          (req.method !== 'GET' && origin !== `http://${host}`)) {
          respond(403, { error: 'Der Admin-Zugriff ist nur lokal und von derselben Adresse erlaubt.' });
          return;
        }
        try {
          if (req.url === '/settings' && req.method === 'GET') {
            const data = await readFile(settingsPath, 'utf8');
            respond(200, { records: JSON.parse(data), version: hash(data) });
          } else if (req.url === '/settings' && req.method === 'PUT') {
            const body = JSON.parse(await readBody(req, 2 * 1024 * 1024));
            const error = validateProjectRecords(body.records);
            if (error) return respond(400, { error });
            if (writing) return respond(409, { error: 'Ein anderer Speichervorgang läuft. Bitte erneut versuchen.' });
            writing = true;
            try {
              const current = await readFile(settingsPath, 'utf8');
              if (body.version !== hash(current)) return respond(409, { error: 'Die Daten wurden zwischenzeitlich geändert. Bitte Seite neu laden.' });
              const next = `${JSON.stringify(body.records, null, 2)}\n`;
              const temp = `${settingsPath}.${randomUUID()}.tmp`;
              await writeFile(temp, next, { flag: 'wx' });
              await rename(temp, settingsPath);
              respond(200, { version: hash(next) });
            } finally {
              writing = false;
            }
          } else if (req.url === '/upload' && req.method === 'POST') {
            const body = JSON.parse(await readBody(req, 8 * 1024 * 1024));
            if (typeof body.data !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.data)) return respond(400, { error: 'Ungültige Bilddatei.' });
            const buffer = Buffer.from(body.data, 'base64');
            const ext = imageExtension(buffer);
            if (!ext || buffer.length > 5 * 1024 * 1024) return respond(400, { error: 'Nur PNG, JPEG oder WebP bis 5 MB sind erlaubt.' });
            await mkdir(mediaDir, { recursive: true });
            const name = `${randomUUID()}.${ext}`;
            await writeFile(path.join(mediaDir, name), buffer, { flag: 'wx' });
            respond(200, { src: `/admin-media/${name}` });
          } else respond(404, { error: 'Unbekannte Admin-Anfrage.' });
        } catch (error) {
          console.error('Admin-Fehler:', error);
          if (!res.headersSent && !res.destroyed) respond(500, { error: 'Speichern oder Laden fehlgeschlagen. Details stehen im Terminal.' });
        }
      });
    }
  };
}
