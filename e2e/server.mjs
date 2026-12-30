import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

/** Static server with single-page-application fallback. */
export function serve(dir, port) {
  const server = createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(dir, path.normalize(url));
    if (!existsSync(file) || statSync(file).isDirectory()) {
      if (path.extname(url)) return res.writeHead(404).end();
      file = path.join(dir, 'index.html');
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

if (process.argv[1] === import.meta.filename) {
  const [dir, port = '4300'] = process.argv.slice(2);
  await serve(path.resolve(dir), Number(port));
  console.log(`http://localhost:${port}`);
}
