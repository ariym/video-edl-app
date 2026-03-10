import React from 'react';
import { EdlSegment } from '../types';
import { SegmentThumb } from './SegmentThumb';

interface TimelineProps {
  segments: EdlSegment[];
  activeIndex: number;
  currentTime: number;
  onSegmentClick: (index: number) => void;
}

function formatTime(seconds: number): string {
  if (seconds < 0) return '?';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const Timeline: React.FC<TimelineProps> = ({
  segments,
  activeIndex,
  currentTime,
  onSegmentClick,
}) => {
  if (segments.length === 0) {
    return (
      <div style={{
        padding: 16,
        color: '#666',
        textAlign: 'center',
        fontSize: 13,
      }}>
        No segments loaded. Open an EDL file to see the timeline.
      </div>
    );
  }

  const totalDuration = segments.reduce(
    (sum, seg) => sum + (seg.length > 0 ? seg.length : 60),
    0
  );

  const getSegmentProgress = (seg: EdlSegment, idx: number): number => {
    if (idx !== activeIndex) return idx < activeIndex ? 1 : 0;
    const elapsed = currentTime - seg.start;
    const duration = seg.length > 0 ? seg.length : 60;
    return Math.max(0, Math.min(1, elapsed / duration));
  };

  return (
    <div style={{
      display: 'flex',
      gap: 4,
      overflowX: 'auto',
      padding: '8px 0',
      minHeight: 90,
      alignItems: 'stretch',
    }}>
      {segments.map((seg, idx) => {
        const duration = seg.length > 0 ? seg.length : 60;
        const widthPercent = Math.max(8, (duration / totalDuration) * 100);
        const isActive = idx === activeIndex;
        const progress = getSegmentProgress(seg, idx);

        return (
          <div
            key={idx}
            onClick={() => onSegmentClick(idx)}
            style={{
              flex: `0 0 ${widthPercent}%`,
              minWidth: 100,
              maxWidth: 300,
              height: 80,
              borderRadius: 6,
              overflow: 'hidden',
              cursor: 'pointer',
              position: 'relative',
              border: isActive ? '2px solid #4a9eff' : '2px solid transparent',
              transition: 'border-color 0.2s',
            }}
          >
            <SegmentThumb videoPath={seg.resolvedPath} time={seg.start} />

            {/* Progress overlay */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: `${progress * 100}%`,
              height: 3,
              background: '#4a9eff',
              transition: 'width 0.15s',
            }} />

            {/* Info overlay */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '12px 6px 4px',
              background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
            }}>
              <span style={{
                color: '#fff',
                fontSize: 10,
                fontWeight: 500,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: '60%',
              }}>
                {seg.title || seg.file}
              </span>
              <span style={{ color: '#aaa', fontSize: 10, flexShrink: 0 }}>
                {formatTime(seg.start)}{seg.length > 0 ? ` - ${formatTime(seg.start + seg.length)}` : ''}
              </span>
            </div>

            {/* Duration badge */}
            {seg.length > 0 && (
              <div style={{
                position: 'absolute',
                top: 4,
                right: 4,
                background: 'rgba(0,0,0,0.7)',
                color: '#fff',
                fontSize: 10,
                padding: '1px 5px',
                borderRadius: 3,
              }}>
                {formatTime(seg.length)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
