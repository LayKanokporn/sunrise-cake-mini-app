import React from 'react';

export function SkeletonCard() {
  return (
    <div className="skel-card">
      <div className="skel-img shimmer" />
      <div className="skel-body">
        <div className="skel-line shimmer" style={{ width: '80%' }} />
        <div className="skel-line shimmer" style={{ width: '50%', height: 10 }} />
        <div className="skel-line shimmer" style={{ width: '40%', marginTop: 8 }} />
      </div>
    </div>
  );
}

export function SkeletonRow({ height = 12, width = '100%' }) {
  return <div className="skel-line shimmer" style={{ height, width }} />;
}

export function SkeletonGrid({ count = 4 }) {
  return (
    <div className="cake-grid">
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );
}
