export interface EdlSegment {
  file: string;
  start: number;
  length: number;
  title?: string;
  resolvedPath: string;
}

export interface EdlData {
  segments: EdlSegment[];
  edlPath: string;
}

export interface FileItem {
  id: string;
  name: string;
  isDir: boolean;
  size?: number;
  modDate?: string;
  ext?: string;
}
