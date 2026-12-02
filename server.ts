import express from 'express';
import {
  spawn,
  execFileSync,
  type ChildProcessWithoutNullStreams,
} from 'child_process';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';
import {
  executeFallbackEvaluation,
  executeFallbackStep,
} from './src/ai/fallbackEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Persistent Python 3 AI Subprocess Manager (JSON-RPC over stdin/stdout)
class PythonAIBridge {
  proc: ChildProcessWithoutNullStreams | null = null;
  unavailable = false;
  queue: Array<{
    resolve: (val: unknown) => void;
    reject: (err: Error) => void;
    timer: ReturnType<typeof setTimeout>;
  }> = [];

  startDaemon() {
    if (this.unavailable) return;
    try {
      const scriptPath = path.join(__dirname, 'ai_engine.py');
      if (!fs.existsSync(scriptPath)) {
        this.unavailable = true;
        return;
      }

      const child = spawn('python3', ['-u', scriptPath, '--daemon'], {
        cwd: __dirname,
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      this.proc = child;

      const rejectAllPending = (err: Error) => {
        while (this.queue.length > 0) {
          const item = this.queue.shift()!;
          clearTimeout(item.timer);
          item.reject(err);
        }
      };

      child.stdin.on('error', () => {
        if (this.proc === child) this.proc = null;
      });
      child.stdout.on('error', () => {
        if (this.proc === child) this.proc = null;
      });
      child.stderr.on('error', () => {});

      const rl = readline.createInterface({
        input: child.stdout,
        terminal: false,
      });

      rl.on('line', (line) => {
        const pending = this.queue.shift();
        if (!pending) return;
        clearTimeout(pending.timer);
        try {
          const parsed = JSON.parse(line);
          pending.resolve(parsed);
        } catch (err) {
          pending.reject(err instanceof Error ? err : new Error(String(err)));
        }
      });

      child.on('error', (err: NodeJS.ErrnoException) => {
        if (err?.code === 'ENOENT') {
          this.unavailable = true;
        }
        if (this.proc === child) this.proc = null;
        rejectAllPending(new Error('Python 3 process unavailable'));
      });

      child.on('exit', () => {
        if (this.proc === child) this.proc = null;
        rejectAllPending(new Error('Python daemon exited'));
      });
    } catch {
      this.proc = null;
    }
  }

  async request(payload: Record<string, unknown>): Promise<unknown> {
    if (this.unavailable) {
      throw new Error('Python 3 process unavailable');
    }
    if (!this.proc || this.proc.killed || this.proc.stdin.destroyed) {
      this.startDaemon();
    }
    const activeProc = this.proc;
    if (!activeProc || activeProc.stdin.destroyed) {
      throw new Error('Python 3 process unavailable');
    }

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const idx = this.queue.findIndex((q) => q.timer === timer);
        if (idx !== -1) this.queue.splice(idx, 1);
        reject(new Error('Python AI Engine request timeout'));
      }, 1500);

      this.queue.push({ resolve, reject, timer });
      try {
        activeProc.stdin.write(JSON.stringify(payload) + '\n');
      } catch (err) {
        const idx = this.queue.findIndex((q) => q.timer === timer);
        if (idx !== -1) this.queue.splice(idx, 1);
        clearTimeout(timer);
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    });
  }
}

const pythonBridge = new PythonAIBridge();

async function startServer() {
  const app = express();
  const preferredPort = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Healthcheck endpoint for Cloud Run readiness
  app.get('/healthz', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // 1. Live AI Step Endpoint (Executes A*, BFS, GBFS, and KNN in Python 3)
  app.post('/api/ai/step', async (req, res) => {
    const payload = {
      action: 'step',
      grid: req.body?.grid ?? [],
      trackerPos: req.body?.trackerPos ?? [1, 1],
      playerPos: req.body?.playerPos ?? [7, 7],
      cores: req.body?.cores ?? [],
      hazardZones: req.body?.hazardZones ?? [],
      algorithm: req.body?.algorithm ?? 'astar',
      features: req.body?.features ?? [280.0, 0.35, 0.3, 0.75, 0.12],
      k: Number(req.body?.k ?? 5),
    };

    try {
      const pyResult = await pythonBridge.request(payload);
      res.json(pyResult);
    } catch {
      const fallback = executeFallbackStep(payload);
      res.json(fallback);
    }
  });

  // 2. KNN Cross-Validation & Confusion Matrix Endpoint
  app.post('/api/ai/evaluate', async (req, res) => {
    const k = Number(req.body?.k ?? 5);
    try {
      const pyEval = await pythonBridge.request({
        action: 'evaluate_knn',
        k,
      });
      res.json(pyEval);
    } catch {
      const fallbackEval = executeFallbackEvaluation(k);
      res.json(fallbackEval);
    }
  });

  // 3. Python Source Code & Terminal Demo Output Endpoint for AI Lab Deliverable
  app.get('/api/ai/python-source', (_req, res) => {
    try {
      const scriptPath = path.join(__dirname, 'ai_engine.py');
      const sourceCode = fs.readFileSync(scriptPath, 'utf-8');
      let cliDemoOutput = '';
      try {
        cliDemoOutput = execFileSync('python3', [scriptPath, '--demo'], {
          encoding: 'utf-8',
          timeout: 3000,
        });
      } catch {
        cliDemoOutput =
          'Python 3 AI Engine Ready. Run `python3 ai_engine.py --demo` in terminal.';
      }
      res.json({
        status: 'ok',
        filename: 'ai_engine.py',
        sourceCode,
        cliDemoOutput,
      });
    } catch (err) {
      res.status(500).json({
        status: 'error',
        message: err instanceof Error ? err.message : 'Unable to read ai_engine.py',
      });
    }
  });

  const distPath = path.join(__dirname, 'dist');
  const hasBuiltDist = fs.existsSync(path.join(distPath, 'index.html'));
  const useViteDev =
    process.env.NODE_ENV === 'development' ||
    (process.env.NODE_ENV !== 'production' && !hasBuiltDist);

  if (useViteDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const listenOnPort = (port: number) => {
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`AEGIS PROTOCOL Server listening on http://0.0.0.0:${port}`);
      pythonBridge.startDaemon();
    });

    server.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE' && port !== 3000) {
        console.warn(`Port ${port} already in use, falling back to port 3000`);
        listenOnPort(3000);
        return;
      }
      console.error('Server listen failed:', err);
      process.exit(1);
    });
  };

  listenOnPort(preferredPort);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
