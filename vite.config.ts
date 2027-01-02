import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Lets the edit page write its one file, public/edits.json, while the page is served from this computer. */
function saveEdits(): Plugin {
  const handle = (...files: string[]) => (req: IncomingMessage, res: ServerResponse) => {
    const answer = (code: number) => {
      res.statusCode = code;
      res.end();
    };
    // a JSON request from another site would be refused by the browser before it gets here
    if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return answer(405);
    let body = '';
    req.on('data', (chunk) => {
      if ((body += chunk).length > 5e6) req.destroy();
    });
    req.on('end', () => {
      try {
        const { rail, road, removed, cuts = [] } = JSON.parse(body);
        if (![rail, road, removed, cuts].every(Array.isArray)) return answer(400);
        for (const file of files) writeFileSync(file, JSON.stringify({ rail, road, removed, cuts }, null, 1));
        answer(204);
      } catch {
        answer(400);
      }
    });
  };
  // read it afresh each time: the server's own list of public files misses one first written while it runs
  const read = (file: string) => (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.method !== 'GET') return next();
    let body: string;
    try {
      body = readFileSync(file, 'utf8');
    } catch {
      return next();
    }
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(body);
  };
  return {
    name: 'save-edits',
    configureServer: (s) => {
      s.middlewares.use('/edits.json', read('public/edits.json'));
      s.middlewares.use('/api/edits', handle('public/edits.json'));
    },
    // the built site serves its own copy, so keep that one as well as the source
    configurePreviewServer: (s) => {
      s.middlewares.use('/edits.json', read('public/edits.json'));
      s.middlewares.use('/api/edits', handle('public/edits.json', 'dist/edits.json'));
    },
  };
}

/**
 * Maps: the files under public/cells and public/overview are read afresh (they appear while the server runs), and
 * /api/maps runs tools/fetch_area.py for the map page, one download at a time.
 */
function maps(): Plugin {
  let job: { running: boolean; log: string[]; error?: boolean } = { running: false, log: [] };

  const files = (folder: string) => (req: IncomingMessage, res: ServerResponse) => {
    const root = resolve(folder), file = resolve(root, '.' + decodeURIComponent(req.url!.split('?')[0]));
    try {
      if (!file.startsWith(root + sep)) throw new Error('outside');
      const body = readFileSync(file);
      res.setHeader('Content-Type', file.endsWith('.json') ? 'application/json' : 'application/octet-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.end(body);
    } catch {
      res.statusCode = 404;
      res.end();
    }
  };

  const start = (args: string[]) => {
    job = { running: true, log: [] };
    const child = spawn('python', ['-u', 'tools/fetch_area.py', ...args], { env: { ...process.env, PYTHONUTF8: '1' } });
    const hear = (chunk: Buffer) => {
      process.stdout.write(chunk);
      job.log.push(...chunk.toString('utf8').split(/\r?\n/).filter(Boolean));
      job.log.splice(0, job.log.length - 8);
    };
    child.stdout.on('data', hear);
    child.stderr.on('data', hear);
    child.on('error', (e) => hear(Buffer.from(`python を起動できません: ${e.message}`)));
    child.on('close', (code) => {
      job.running = false;
      job.error = code !== 0;
      if (job.error) job.log.push('ダウンロードできませんでした。もう一度実行すると、取れた所から続けます。');
    });
  };

  /** The script arguments a request asks for, or nothing if it is not one the map page makes. */
  const wanted = ({ cell, cells, refresh }: Record<string, unknown>): string[] | null => {
    if (typeof cell === 'string') return /^\d{2,3}_\d{3}$/.test(cell) ? [`--overview=${cell}`] : null;
    if (!Array.isArray(cells) || !cells.length || cells.length > 150 || !cells.every((c) => typeof c === 'string' && /^\d{3,4}_\d{4}$/.test(c))) return null;
    return [`--cells=${cells.join(',')}`, ...(refresh === true ? ['--refresh'] : [])];
  };

  const api = (req: IncomingMessage, res: ServerResponse) => {
    const answer = (code: number, body?: unknown) => {
      res.statusCode = code;
      if (body) res.setHeader('Content-Type', 'application/json');
      res.end(body ? JSON.stringify(body) : undefined);
    };
    if (req.method === 'GET') return answer(200, job);
    if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return answer(405);
    let body = '';
    req.on('data', (chunk) => {
      if ((body += chunk).length > 4000) req.destroy();
    });
    req.on('end', () => {
      try {
        const run = wanted(JSON.parse(body));
        if (!run) return answer(400);
        if (job.running) return answer(409);
        start(run);
        answer(202);
      } catch {
        answer(400);
      }
    });
  };

  const use = (s: { middlewares: { use(path: string, handle: typeof api): unknown } }) => {
    s.middlewares.use('/cells', files('public/cells'));
    s.middlewares.use('/overview', files('public/overview'));
    s.middlewares.use('/api/maps', api);
  };
  return { name: 'maps', configureServer: use, configurePreviewServer: use };
}

export default defineConfig({
  plugins: [saveEdits(), maps()],
  server: { watch: { ignored: ['**/public/edits.json', '**/public/cells/**', '**/public/overview/**'] } },
  base: './',
  build: { rollupOptions: { input: ['index.html', 'play.html', 'editor.html'] } },
});
