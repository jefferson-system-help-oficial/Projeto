import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import express from 'express';
import {
  generateVideoFromPrompt,
  validateStoryboardSummary,
} from './src/server/storyboardGenerator.ts';
import type {
  AspectRatio,
  GeneratedVideoProject,
  Storyboard,
  WordTiming,
} from './src/types/video.ts';

const PORT = Number(process.env.PORT) || 3000;
const ROOT = process.cwd();

function formatGeminiError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return 'Chave da API Gemini inválida ou sem permissão. Verifique a chave em Settings > Secrets.';
  }
  if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand')) {
    return 'Os servidores da IA estão com alta demanda temporária no momento. Aguarde alguns segundos e clique em Gerar Vídeo 3D novamente.';
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return 'Limite de requisições atingido no momento. Aguarde alguns instantes e tente novamente.';
  }
  return msg;
}

function loadExampleProject(folderName: string, id: string, promptLabel: string): GeneratedVideoProject | null {
  try {
    const dir = path.join(ROOT, 'public', 'projects', folderName);
    const sbPath = path.join(dir, 'storyboard.json');
    if (!fs.existsSync(sbPath)) return null;

    const storyboard = JSON.parse(fs.readFileSync(sbPath, 'utf8')) as Storyboard;
    const palavrasPath = path.join(dir, storyboard.palavras || 'palavras.json');
    const palavras: WordTiming[] = fs.existsSync(palavrasPath)
      ? JSON.parse(fs.readFileSync(palavrasPath, 'utf8'))
      : [];

    const narracaoPath = path.join(dir, 'narracao.txt');
    const narracao = fs.existsSync(narracaoPath)
      ? fs.readFileSync(narracaoPath, 'utf8').trim()
      : palavras.map((w) => w.palavra).join(' ');

    const audioPath = path.join(dir, storyboard.audio || 'narracao.wav');
    const audioUrl = fs.existsSync(audioPath)
      ? `/projects/${folderName}/${storyboard.audio || 'narracao.wav'}`
      : null;

    const validation = validateStoryboardSummary(storyboard);
    return {
      id,
      titulo: storyboard.titulo,
      prompt: promptLabel,
      narracao,
      storyboard,
      palavras,
      audioUrl,
      postagem: {
        titulo: storyboard.titulo,
        legenda: `${storyboard.titulo} — vídeo explicativo 3D passo a passo.`,
        hashtags: ['#engenharia', '#3d', '#explicativo', '#curiosidades'],
        comentarioFixado:
          storyboard.cenas[storyboard.cenas.length - 1]?.textos?.find((t) =>
            /\?/.test(t.texto),
          )?.texto || 'O que você achou?',
      },
      validation,
      createdAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/examples', (_req, res) => {
    const examples = [
      loadExampleProject(
        'exemplo-asfalto',
        'exemplo-asfalto',
        'Quero um vídeo de 120 segundos sobre: como é feito o asfalto da rua (explicativo e bonito).',
      ),
      loadExampleProject(
        'exemplo-casa',
        'exemplo-casa',
        'Quero um vídeo explicativo 3D mostrando passo a passo como uma casa é construída.',
      ),
    ].filter((x): x is GeneratedVideoProject => x !== null);

    res.json({ examples });
  });

  app.post('/api/generate-video', async (req, res) => {
    const body = req.body as {
      prompt?: string;
      durationSec?: number;
      aspectRatio?: AspectRatio;
      voiceName?: string;
      includeVoice?: boolean;
    };

    const prompt = (body.prompt || '').trim();
    if (!prompt) {
      res.status(400).json({ error: 'Cole ou digite um prompt antes de gerar o vídeo.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'Chave GEMINI_API_KEY não configurada no servidor. Configure em Settings > Secrets.',
      });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const durationSec = Math.min(120, Math.max(12, Number(body.durationSec) || 30));
      const aspectRatio: AspectRatio =
        body.aspectRatio === '16:9' || body.aspectRatio === '1:1' ? body.aspectRatio : '9:16';
      const voiceName = body.voiceName || 'Puck';
      const includeVoice = body.includeVoice !== false;

      const project = await generateVideoFromPrompt(
        { prompt, durationSec, aspectRatio, voiceName, includeVoice },
        (step, message) => {
          sendEvent({ type: 'progress', step, message });
        },
      );

      sendEvent({ type: 'complete', project });
      res.end();
    } catch (err) {
      sendEvent({ type: 'error', error: formatGeminiError(err) });
      res.end();
    }
  });

  const MP4_JOB_PREFIX = 'estudio3d-mp4-';
  const isValidJobId = (jobId: string) => /^[a-zA-Z0-9_-]{8,64}$/.test(jobId);

  const cleanupOldMp4Jobs = () => {
    try {
      const tmp = os.tmpdir();
      const now = Date.now();
      for (const entry of fs.readdirSync(tmp)) {
        if (!entry.startsWith(MP4_JOB_PREFIX)) continue;
        const full = path.join(tmp, entry);
        const stat = fs.statSync(full);
        if (now - stat.mtimeMs > 30 * 60 * 1000) {
          fs.rmSync(full, { recursive: true, force: true });
        }
      }
    } catch {
      // Ignore cleanup errors
    }
  };

  app.post('/api/export-mp4/start', (req, res) => {
    cleanupOldMp4Jobs();
    const body = (req.body || {}) as { fps?: number; audioUrl?: string | null };
    const fps = Math.min(60, Math.max(12, Math.round(Number(body.fps) || 30)));
    const jobId = crypto.randomUUID();
    const dir = path.join(os.tmpdir(), `${MP4_JOB_PREFIX}${jobId}`);
    fs.mkdirSync(dir, { recursive: true });

    let audioFile: string | null = null;
    const rawAudio = typeof body.audioUrl === 'string' ? body.audioUrl.trim() : '';

    if (rawAudio.startsWith('data:audio/')) {
      const commaIdx = rawAudio.indexOf(',');
      if (commaIdx > 0) {
        const header = rawAudio.slice(0, commaIdx);
        const b64 = rawAudio.slice(commaIdx + 1);
        const ext = header.includes('mpeg') || header.includes('mp3') ? 'mp3' : 'wav';
        audioFile = `audio.${ext}`;
        fs.writeFileSync(path.join(dir, audioFile), Buffer.from(b64, 'base64'));
      }
    } else if (rawAudio.startsWith('/projects/')) {
      const projectsRoot = path.resolve(ROOT, 'public', 'projects');
      const relPath = rawAudio.slice('/projects/'.length);
      const resolved = path.resolve(projectsRoot, relPath);
      if (resolved.startsWith(projectsRoot + path.sep) && fs.existsSync(resolved)) {
        const ext = path.extname(resolved).replace('.', '') || 'wav';
        audioFile = `audio.${ext}`;
        fs.copyFileSync(resolved, path.join(dir, audioFile));
      }
    }

    fs.writeFileSync(
      path.join(dir, 'meta.json'),
      JSON.stringify({ fps, audioFile }),
      'utf8',
    );
    res.json({ jobId });
  });

  app.post(
    '/api/export-mp4/chunk/:jobId',
    express.raw({ type: 'application/octet-stream', limit: '45mb' }),
    (req, res) => {
      const { jobId } = req.params;
      if (!isValidJobId(jobId)) {
        res.status(400).json({ error: 'ID de exportação inválido.' });
        return;
      }
      const dir = path.join(os.tmpdir(), `${MP4_JOB_PREFIX}${jobId}`);
      if (!fs.existsSync(dir)) {
        res.status(404).json({ error: 'Sessão de exportação expirada.' });
        return;
      }
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: 'Nenhum quadro recebido.' });
        return;
      }
      fs.appendFileSync(path.join(dir, 'frames.mjpeg'), req.body);
      res.json({ ok: true, bytes: req.body.length });
    },
  );

  app.post('/api/export-mp4/finish/:jobId', async (req, res) => {
    const { jobId } = req.params;
    if (!isValidJobId(jobId)) {
      res.status(400).json({ error: 'ID de exportação inválido.' });
      return;
    }
    const dir = path.join(os.tmpdir(), `${MP4_JOB_PREFIX}${jobId}`);
    const cleanup = () => {
      try {
        fs.rmSync(dir, { recursive: true, force: true });
      } catch {
        // Ignore cleanup errors
      }
    };

    if (!fs.existsSync(dir)) {
      res.status(404).json({ error: 'Sessão de exportação não encontrada.' });
      return;
    }

    try {
      const metaPath = path.join(dir, 'meta.json');
      const mjpegPath = path.join(dir, 'frames.mjpeg');
      if (!fs.existsSync(metaPath) || !fs.existsSync(mjpegPath) || fs.statSync(mjpegPath).size === 0) {
        cleanup();
        res.status(400).json({ error: 'Quadros de vídeo ausentes para conversão MP4.' });
        return;
      }

      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as {
        fps?: number;
        audioFile?: string | null;
      };
      const fps = Math.min(60, Math.max(12, Number(meta.fps) || 30));
      const audioPath = meta.audioFile ? path.join(dir, meta.audioFile) : null;
      const hasAudio = Boolean(audioPath && fs.existsSync(audioPath));
      const outPath = path.join(dir, 'out.mp4');

      const args = [
        '-y',
        '-framerate',
        String(fps),
        '-f',
        'mjpeg',
        '-i',
        mjpegPath,
      ];
      if (hasAudio && audioPath) {
        args.push('-i', audioPath);
      }
      args.push(
        '-vf',
        'scale=trunc(iw/2)*2:trunc(ih/2)*2',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '21',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
      );
      if (hasAudio) {
        args.push('-c:a', 'aac', '-b:a', '128k', '-shortest');
      }
      args.push(outPath);

      await new Promise<void>((resolve, reject) => {
        const ff = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
        let stderr = '';
        ff.stderr.on('data', (d) => {
          stderr += d.toString();
          if (stderr.length > 4000) stderr = stderr.slice(-4000);
        });
        ff.on('error', (err) => reject(err));
        ff.on('close', (code) => {
          if (code === 0 && fs.existsSync(outPath)) resolve();
          else reject(new Error(`FFmpeg falhou (${code}): ${stderr.slice(-300)}`));
        });
      });

      const mp4Buffer = fs.readFileSync(outPath);
      cleanup();
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Disposition', 'attachment; filename="video-3d.mp4"');
      res.setHeader('Content-Length', String(mp4Buffer.length));
      res.send(mp4Buffer);
    } catch (err) {
      cleanup();
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Erro ao gerar arquivo MP4.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use('/projects', express.static(path.join(ROOT, 'public', 'projects')));
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
