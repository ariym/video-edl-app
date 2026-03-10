import React, { useState } from 'react';

interface SegmentThumbProps {
  videoPath: string;
  time: number;
}

export const SegmentThumb: React.FC<SegmentThumbProps> = ({ videoPath, time }) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const src = `/api/thumbnail?path=${encodeURIComponent(videoPath)}&time=${time}`;

  if (errored) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        background: '#2a2a2a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#666',
        fontSize: 11,
      }}>
        No preview
      </div>
    );
  }

  return (
    <>
      {!loaded && (
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
        }} />
      )}
      <img
        src={src}
        alt="segment thumbnail"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: loaded ? 'block' : 'none',
        }}
      />
    </>
  );
};
