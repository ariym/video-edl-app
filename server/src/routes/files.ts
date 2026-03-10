import { Router, Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

export const filesRouter = Router();

const MEDIA_ROOT = process.env.MEDIA_ROOT || os.homedir();

const VIDEO_EXTENSIONS = new Set(['.mp4', '.mkv', '.avi', '.mov', '.webm', '.m4v', '.ts', '.mts']);
const EDL_EXTENSION = '.edl';

function isAllowed(ext: string): boolean {
  return VIDEO_EXTENSIONS.has(ext) || ext === EDL_EXTENSION;
}

filesRouter.get('/', async (req: Request, res: Response) => {
  try {
    const requestedPath = (req.query.path as string) || '';
    const fullPath = path.resolve(MEDIA_ROOT, requestedPath);

    if (!fullPath.startsWith(path.resolve(MEDIA_ROOT))) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const files = await Promise.all(
      entries
        .filter((entry) => {
          if (entry.name.startsWith('.')) return false;
          if (entry.isDirectory()) return true;
          const ext = path.extname(entry.name).toLowerCase();
          return isAllowed(ext);
        })
        .map(async (entry) => {
          const entryPath = path.join(fullPath, entry.name);
          let size: number | undefined;
          let modDate: string | undefined;
          try {
            const stat = await fs.stat(entryPath);
            size = stat.size;
            modDate = stat.mtime.toISOString();
          } catch {
            // skip stat errors
          }
          return {
            id: path.join(requestedPath, entry.name),
            name: entry.name,
            isDir: entry.isDirectory(),
            size: entry.isDirectory() ? undefined : size,
            modDate,
            ext: entry.isDirectory() ? undefined : path.extname(entry.name).toLowerCase(),
          };
        })
    );

    files.sort((a, b) => {
      if (a.isDir && !b.isDir) return -1;
      if (!a.isDir && b.isDir) return 1;
      return a.name.localeCompare(b.name);
    });

    res.json({ path: requestedPath, root: MEDIA_ROOT, files });
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      res.status(404).json({ error: 'Directory not found' });
    } else if (err.code === 'EACCES') {
      res.status(403).json({ error: 'Permission denied' });
    } else {
      console.error('Files error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});
