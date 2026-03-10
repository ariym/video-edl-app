import { Router, Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { parseEdl } from '../lib/edlParser.js';

export const edlRouter = Router();

const MEDIA_ROOT = process.env.MEDIA_ROOT || os.homedir();

edlRouter.get('/', async (req: Request, res: Response) => {
  try {
    const filePath = req.query.path as string;
    if (!filePath) {
      res.status(400).json({ error: 'path parameter required' });
      return;
    }

    const fullPath = path.resolve(MEDIA_ROOT, filePath);
    if (!fullPath.startsWith(path.resolve(MEDIA_ROOT))) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const content = await fs.readFile(fullPath, 'utf-8');
    const edlDir = path.dirname(fullPath);
    const result = parseEdl(content, edlDir);

    const segments = result.segments.map((seg) => {
      const relPath = path.relative(path.resolve(MEDIA_ROOT), seg.resolvedPath);
      return {
        file: seg.file,
        start: seg.start,
        length: seg.length,
        title: seg.title,
        resolvedPath: relPath,
      };
    });

    res.json({ edlPath: filePath, segments });
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      res.status(404).json({ error: 'EDL file not found' });
    } else if (err.message?.includes('Invalid mpv EDL')) {
      res.status(400).json({ error: err.message });
    } else {
      console.error('EDL error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});
