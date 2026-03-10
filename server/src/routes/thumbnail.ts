import { Router, Request, Response } from 'express';
import path from 'path';
import os from 'os';
import fs from 'fs';
import fsp from 'fs/promises';
import crypto from 'crypto';
import ffmpeg from 'fluent-ffmpeg';

export const thumbnailRouter = Router();

const MEDIA_ROOT = process.env.MEDIA_ROOT || os.homedir();
const CACHE_DIR = path.join(os.tmpdir(), 'video-edl-thumbs');

async function ensureCacheDir() {
  await fsp.mkdir(CACHE_DIR, { recursive: true });
}

function getCacheKey(filePath: string, time: number): string {
  const hash = crypto.createHash('md5').update(filePath).digest('hex');
  return `${hash}_${time.toFixed(2)}.jpg`;
}

thumbnailRouter.get('/', async (req: Request, res: Response) => {
  try {
    const filePath = req.query.path as string;
    const time = parseFloat(req.query.time as string);

    if (!filePath) {
      res.status(400).json({ error: 'path parameter required' });
      return;
    }
    if (isNaN(time)) {
      res.status(400).json({ error: 'valid time parameter required' });
      return;
    }

    const fullPath = path.resolve(MEDIA_ROOT, filePath);
    if (!fullPath.startsWith(path.resolve(MEDIA_ROOT))) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    await ensureCacheDir();
    const cacheFile = path.join(CACHE_DIR, getCacheKey(fullPath, time));

    if (fs.existsSync(cacheFile)) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      fs.createReadStream(cacheFile).pipe(res);
      return;
    }

    await new Promise<void>((resolve, reject) => {
      ffmpeg(fullPath)
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .screenshots({
          timestamps: [time],
          filename: path.basename(cacheFile),
          folder: CACHE_DIR,
          size: '320x?',
        });
    });

    if (!fs.existsSync(cacheFile)) {
      res.status(500).json({ error: 'Thumbnail generation failed' });
      return;
    }

    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    fs.createReadStream(cacheFile).pipe(res);
  } catch (err: any) {
    console.error('Thumbnail error:', err);
    res.status(500).json({ error: 'Thumbnail generation failed' });
  }
});
