import path from 'path';

export interface EdlSegment {
  file: string;
  start: number;
  length: number;
  title?: string;
  resolvedPath: string;
}

export interface EdlParseResult {
  segments: EdlSegment[];
  headers: string[];
}

function parseParamValue(raw: string): string {
  const percentMatch = raw.match(/^%(\d+)%([\s\S]*)$/);
  if (percentMatch) {
    const len = parseInt(percentMatch[1], 10);
    return percentMatch[2].substring(0, len);
  }
  return raw;
}

function parseSegmentLine(line: string): Record<string, string> {
  const params: Record<string, string> = {};
  const positionalNames = ['file', 'start', 'length'];
  let positionalIndex = 0;

  let i = 0;
  while (i < line.length) {
    let token = '';
    // Check for percent-encoded value
    if (line[i] === '%') {
      const numStart = i + 1;
      let numEnd = numStart;
      while (numEnd < line.length && /\d/.test(line[numEnd])) numEnd++;
      if (numEnd > numStart && line[numEnd] === '%') {
        const len = parseInt(line.substring(numStart, numEnd), 10);
        const valueStart = numEnd + 1;
        token = line.substring(valueStart, valueStart + len);
        i = valueStart + len;
        if (i < line.length && line[i] === ',') i++;

        const name = positionalNames[positionalIndex] || `param${positionalIndex}`;
        params[name] = token;
        positionalIndex++;
        continue;
      }
    }

    // Read until comma
    const commaIdx = line.indexOf(',', i);
    token = commaIdx === -1 ? line.substring(i) : line.substring(i, commaIdx);
    i = commaIdx === -1 ? line.length : commaIdx + 1;

    const eqIdx = token.indexOf('=');
    if (eqIdx !== -1) {
      const name = token.substring(0, eqIdx);
      const value = parseParamValue(token.substring(eqIdx + 1));
      params[name] = value;
    } else {
      const name = positionalNames[positionalIndex] || `param${positionalIndex}`;
      params[name] = parseParamValue(token);
      positionalIndex++;
    }
  }

  return params;
}

export function parseEdl(content: string, edlDir: string): EdlParseResult {
  const normalized = content.replace(/;/g, '\n');
  const lines = normalized.split('\n');

  if (lines.length === 0 || lines[0].trim() !== '# mpv EDL v0') {
    throw new Error('Invalid mpv EDL file: missing "# mpv EDL v0" header');
  }

  const segments: EdlSegment[] = [];
  const headers: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line === '' || line.startsWith('#')) continue;

    if (line.startsWith('!')) {
      headers.push(line.substring(1));
      continue;
    }

    const params = parseSegmentLine(line);
    if (!params.file) continue;

    const file = params.file;
    const start = params.start ? parseFloat(params.start) : 0;
    const length = params.length ? parseFloat(params.length) : -1;
    const title = params.title;

    const resolvedPath = path.isAbsolute(file)
      ? file
      : path.resolve(edlDir, file);

    segments.push({ file, start, length, title, resolvedPath });
  }

  return { segments, headers };
}
