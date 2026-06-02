import React from 'react';

export default function Loading({ text = 'กำลังโหลด...' }) {
  return (
    <div className="loading">
      <div className="loading-cake">
        <span>🎂</span>
      </div>
      <div className="loading-text">{text}</div>
    </div>
  );
}
