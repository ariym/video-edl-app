import React, { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { EdlSegment } from '../types';

export interface VideoPlayerHandle {
  seekTo: (time: number) => void;
  getCurrentTime: () => number;
  play: () => void;
  pause: () => void;
}

interface VideoPlayerProps {
  videoPath: string | null;
  segments: EdlSegment[];
  activeSegmentIndex: number;
  onTimeUpdate: (time: number) => void;
  onSegmentEnd: () => void;
  onDurationLoaded: (duration: number) => void;
}

export const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(
  ({ videoPath, segments, activeSegmentIndex, onTimeUpdate, onSegmentEnd, onDurationLoaded }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const animFrameRef = useRef<number>(0);

    useImperativeHandle(ref, () => ({
      seekTo(time: number) {
        if (videoRef.current) {
          videoRef.current.currentTime = time;
        }
      },
      getCurrentTime() {
        return videoRef.current?.currentTime || 0;
      },
      play() {
        videoRef.current?.play();
      },
      pause() {
        videoRef.current?.pause();
      },
    }));

    const checkSegmentBounds = useCallback(() => {
      const video = videoRef.current;
      if (!video || segments.length === 0 || activeSegmentIndex < 0) return;

      const seg = segments[activeSegmentIndex];
      if (!seg) return;

      const segEnd = seg.length > 0 ? seg.start + seg.length : Infinity;
      if (video.currentTime >= segEnd) {
        video.pause();
        onSegmentEnd();
        return;
      }

      onTimeUpdate(video.currentTime);
    }, [segments, activeSegmentIndex, onTimeUpdate, onSegmentEnd]);

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      const onTime = () => {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = requestAnimationFrame(checkSegmentBounds);
      };

      video.addEventListener('timeupdate', onTime);
      return () => {
        video.removeEventListener('timeupdate', onTime);
        cancelAnimationFrame(animFrameRef.current);
      };
    }, [checkSegmentBounds]);

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      const handleLoaded = () => {
        onDurationLoaded(video.duration);
      };
      video.addEventListener('loadedmetadata', handleLoaded);
      return () => video.removeEventListener('loadedmetadata', handleLoaded);
    }, [onDurationLoaded, videoPath]);

    const videoSrc = videoPath ? `/api/video?path=${encodeURIComponent(videoPath)}` : undefined;

    return (
      <div style={{
        background: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        aspectRatio: '16/9',
        borderRadius: 8,
        overflow: 'hidden',
      }}>
        {videoSrc ? (
          <video
            ref={videoRef}
            src={videoSrc}
            controls
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        ) : (
          <div style={{ color: '#666', fontSize: 14 }}>
            Select a video or EDL file to begin
          </div>
        )}
      </div>
    );
  }
);

VideoPlayer.displayName = 'VideoPlayer';
