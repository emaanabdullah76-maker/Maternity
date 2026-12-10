import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateHistoryNarrative } from './api/generate-history.ts';
import type { AntenatalFormData } from './src/types/antenatal.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-history', async (req, res) => {
    try {
      const formData = (req.body?.data ?? req.body) as AntenatalFormData | undefined;
      const avoidVariant =
        typeof req.body?.avoidVariant === 'number' ? req.body.avoidVariant : undefined;

      if (!formData || typeof formData !== 'object') {
        res.status(400).json({ error: 'Missing antenatal form data payload.' });
        return;
      }

      const result = await generateHistoryNarrative(formData, avoidVariant);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate patient history.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
