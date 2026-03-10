import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FileBrowser as ChonkyFileBrowser,
  FileNavbar,
  FileToolbar,
  FileList,
  FileContextMenu,
  ChonkyActions,
  ChonkyFileActionData,
  FileData,
  FileArray,
} from 'chonky';
import { ChonkyIconFA } from 'chonky-icon-fontawesome';

const ChonkyBrowser = ChonkyFileBrowser as any;
const IconComponent = ChonkyIconFA as any;

interface FileBrowserProps {
  onSelectEdl: (path: string) => void;
  onSelectVideo: (path: string) => void;
}

const VIDEO_EXTENSIONS = new Set(['.mp4', '.mkv', '.avi', '.mov', '.webm', '.m4v', '.ts', '.mts']);

export const FileBrowser: React.FC<FileBrowserProps> = ({ onSelectEdl, onSelectVideo }) => {
  const [currentPath, setCurrentPath] = useState('');
  const [pathInput, setPathInput] = useState('');
  const [pathError, setPathError] = useState('');
  const [files, setFiles] = useState<FileArray>([]);
  const [loading, setLoading] = useState(false);

  const fetchFiles = useCallback(async (dirPath: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/files?path=${encodeURIComponent(dirPath)}`);
      const data = await res.json();
      const chonkyFiles: FileArray = data.files.map((f: any) => ({
        id: f.id,
        name: f.name,
        isDir: f.isDir,
        size: f.size,
        modDate: f.modDate,
        ext: f.ext,
        thumbnailUrl: undefined,
      }));
      setFiles(chonkyFiles);
      setCurrentPath(dirPath);
      setPathInput(dirPath);
      setPathError('');
    } catch (err) {
      console.error('Failed to fetch files:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles('');
  }, [fetchFiles]);

  const folderChain = useMemo(() => {
    const chain: FileData[] = [{ id: '', name: 'Root', isDir: true }];
    if (currentPath) {
      const parts = currentPath.split('/').filter(Boolean);
      let accumulated = '';
      for (const part of parts) {
        accumulated = accumulated ? `${accumulated}/${part}` : part;
        chain.push({ id: accumulated, name: part, isDir: true });
      }
    }
    return chain;
  }, [currentPath]);

  const handleFileAction = useCallback(
    (data: ChonkyFileActionData) => {
      if (data.id === ChonkyActions.OpenFiles.id) {
        const target = data.payload?.targetFile;
        if (!target) return;

        if (target.isDir) {
          fetchFiles(target.id);
        } else {
          const ext = (target.ext || '').toLowerCase();
          if (ext === '.edl') {
            onSelectEdl(target.id);
          } else if (VIDEO_EXTENSIONS.has(ext)) {
            onSelectVideo(target.id);
          }
        }
      }
    },
    [fetchFiles, onSelectEdl, onSelectVideo]
  );

  const fileActions = useMemo(() => [ChonkyActions.OpenFiles], []);

  const navigateToPath = useCallback(async (inputPath: string) => {
    const trimmed = inputPath.trim();
    setPathError('');
    try {
      const res = await fetch(`/api/files?path=${encodeURIComponent(trimmed)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setPathError(body?.error || `Path not found`);
        return;
      }
      const data = await res.json();
      const chonkyFiles: FileArray = data.files.map((f: any) => ({
        id: f.id,
        name: f.name,
        isDir: f.isDir,
        size: f.size,
        modDate: f.modDate,
        ext: f.ext,
        thumbnailUrl: undefined,
      }));
      setFiles(chonkyFiles);
      setCurrentPath(trimmed);
      setPathInput(trimmed);
    } catch {
      setPathError('Failed to navigate to path');
    }
  }, []);

  const handlePathKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        navigateToPath(pathInput);
      } else if (e.key === 'Escape') {
        setPathInput(currentPath);
        setPathError('');
        (e.target as HTMLInputElement).blur();
      }
    },
    [navigateToPath, pathInput, currentPath]
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        display: 'flex',
        gap: 6,
        padding: '6px 8px',
        background: '#1e1e1e',
        borderBottom: '1px solid #333',
        alignItems: 'center',
      }}>
        <input
          type="text"
          value={pathInput}
          onChange={(e) => { setPathInput(e.target.value); setPathError(''); }}
          onKeyDown={handlePathKeyDown}
          placeholder="Enter path…"
          style={{
            flex: 1,
            padding: '5px 8px',
            fontSize: 13,
            fontFamily: 'monospace',
            background: '#2d2d2d',
            color: '#e0e0e0',
            border: pathError ? '1px solid #c44' : '1px solid #444',
            borderRadius: 4,
            outline: 'none',
          }}
        />
        <button
          onClick={() => navigateToPath(pathInput)}
          style={{
            padding: '5px 12px',
            fontSize: 13,
            background: '#3a3a3a',
            color: '#e0e0e0',
            border: '1px solid #555',
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          Go
        </button>
      </div>
      {pathError && (
        <div style={{
          padding: '4px 8px',
          fontSize: 12,
          color: '#f88',
          background: '#2a1a1a',
        }}>
          {pathError}
        </div>
      )}
      <div style={{ flex: 1, minHeight: 0 }}>
      <ChonkyBrowser
        files={files}
        folderChain={folderChain}
        onFileAction={handleFileAction}
        fileActions={fileActions}
        iconComponent={IconComponent}
        defaultFileViewActionId={ChonkyActions.EnableListView.id}
        disableDragAndDrop
      >
        <FileNavbar />
        <FileToolbar />
        <FileList />
        <FileContextMenu />
      </ChonkyBrowser>
      </div>
    </div>
  );
};
