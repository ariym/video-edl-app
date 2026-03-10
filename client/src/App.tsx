import React, { useState, useRef, useCallback } from 'react';
import { FileBrowser } from './components/FileBrowser';
import { VideoPlayer, VideoPlayerHandle } from './components/VideoPlayer';
import { Timeline } from './components/Timeline';
import { useEdl } from './hooks/useEdl';
import { EdlSegment } from './types';

const App: React.FC = () => {
  const playerRef = useRef<VideoPlayerHandle>(null);
  const { edlData, loading: edlLoading, error: edlError, loadEdl, clearEdl } = useEdl();

  const [videoPath, setVideoPath] = useState<string | null>(null);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [, setDuration] = useState(0);

  const segments = edlData?.segments || [];

  const handleSelectVideo = useCallback(
    (path: string) => {
      clearEdl();
      setVideoPath(path);
      setActiveSegmentIndex(0);
      setCurrentTime(0);
    },
    [clearEdl]
  );

  const handleSelectEdl = useCallback(
    async (path: string) => {
      const segs = await loadEdl(path);
      if (segs && segs.length > 0) {
        setVideoPath(segs[0].resolvedPath);
        setActiveSegmentIndex(0);
        setCurrentTime(segs[0].start);
        setTimeout(() => {
          playerRef.current?.seekTo(segs[0].start);
        }, 300);
      }
    },
    [loadEdl]
  );

  const handleTimeUpdate = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  const handleSegmentEnd = useCallback(() => {
    if (activeSegmentIndex < segments.length - 1) {
      const nextIdx = activeSegmentIndex + 1;
      const nextSeg = segments[nextIdx];
      setActiveSegmentIndex(nextIdx);
      setVideoPath(nextSeg.resolvedPath);
      setTimeout(() => {
        playerRef.current?.seekTo(nextSeg.start);
        playerRef.current?.play();
      }, 100);
    }
  }, [activeSegmentIndex, segments]);

  const handleSegmentClick = useCallback(
    (index: number) => {
      const seg = segments[index];
      if (!seg) return;
      setActiveSegmentIndex(index);
      setVideoPath(seg.resolvedPath);
      setTimeout(() => {
        playerRef.current?.seekTo(seg.start);
        playerRef.current?.play();
      }, 100);
    },
    [segments]
  );

  const handleDurationLoaded = useCallback((dur: number) => {
    setDuration(dur);
  }, []);

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      background: '#1a1a1a',
      color: '#e0e0e0',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }}>
      {/* Left panel: File browser */}
      <div style={{
        width: 340,
        minWidth: 280,
        borderRight: '1px solid #333',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid #333',
          fontSize: 13,
          fontWeight: 600,
          color: '#999',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
        }}>
          Files
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <FileBrowser
            onSelectEdl={handleSelectEdl}
            onSelectVideo={handleSelectVideo}
          />
        </div>
      </div>

      {/* Right panel: Player + Timeline */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Video player */}
        <div style={{ flex: 1, padding: 16, minHeight: 0 }}>
          <VideoPlayer
            ref={playerRef}
            videoPath={videoPath}
            segments={segments}
            activeSegmentIndex={activeSegmentIndex}
            onTimeUpdate={handleTimeUpdate}
            onSegmentEnd={handleSegmentEnd}
            onDurationLoaded={handleDurationLoaded}
          />
        </div>

        {/* Status bar */}
        {edlData && (
          <div style={{
            padding: '4px 16px',
            fontSize: 12,
            color: '#888',
            borderTop: '1px solid #333',
          }}>
            EDL: {edlData.edlPath} | {segments.length} segment{segments.length !== 1 ? 's' : ''} | Segment {activeSegmentIndex + 1}/{segments.length}
          </div>
        )}
        {edlLoading && (
          <div style={{ padding: '4px 16px', fontSize: 12, color: '#4a9eff' }}>
            Loading EDL...
          </div>
        )}
        {edlError && (
          <div style={{ padding: '4px 16px', fontSize: 12, color: '#ff6b6b' }}>
            Error: {edlError}
          </div>
        )}

        {/* Timeline */}
        <div style={{
          borderTop: '1px solid #333',
          padding: '8px 16px',
          background: '#222',
        }}>
          <Timeline
            segments={segments}
            activeIndex={activeSegmentIndex}
            currentTime={currentTime}
            onSegmentClick={handleSegmentClick}
          />
        </div>
      </div>

      {/* Global styles */}
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { overflow: hidden; }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: #1a1a1a; }
        ::-webkit-scrollbar-thumb { background: #444; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #555; }
      `}</style>
    </div>
  );
};

export default App;
