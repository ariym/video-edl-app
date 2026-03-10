# Video EDL Player

A React + Node.js application for browsing and playing video files with mpv EDL (Edit Decision List) support. Features a Chonky-powered file browser, HTML5 video player, and a segment timeline with auto-generated thumbnails.

## Requirements

- Node.js 18+
- ffmpeg installed on the system (for thumbnail generation)

## Setup

```bash
npm install
```

Optionally create a `.env` file in `server/` (see `.env.example`):

```bash
cp .env.example server/.env
```

## Development

```bash
npm run dev
```

This starts both the Express backend (port 3001) and Vite dev server (port 5173). Open http://localhost:5173 in your browser.

## Usage

1. Browse your filesystem using the file browser on the left
2. Double-click a video file to play it directly
3. Double-click an `.edl` file (mpv EDL v0 format) to load its segments
4. The timeline at the bottom shows each segment with a thumbnail preview
5. Click any segment to jump to it

## mpv EDL Format

The app supports the mpv EDL v0 format:

```
# mpv EDL v0
video1.mp4,10,20
video2.mkv
video1.mp4,40,10
```

Each line specifies: `filename,start_seconds,length_seconds` (start and length are optional).
