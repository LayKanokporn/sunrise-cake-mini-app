import React from 'react';

export default function EmptyState({ icon = '🍰', title, hint, action }) {
  return (
    <div className="empty-state">
      <div className="empty-illu">
        <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
          <defs>
            <linearGradient id="eg1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fce4ec" />
              <stop offset="100%" stopColor="#ffd9c0" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="50" fill="url(#eg1)" opacity="0.55" />
          <text x="60" y="76" textAnchor="middle" fontSize="50">{icon}</text>
        </svg>
      </div>
      <div className="empty-title">{title}</div>
      {hint && <div className="empty-hint">{hint}</div>}
      {action}
    </div>
  );
}
