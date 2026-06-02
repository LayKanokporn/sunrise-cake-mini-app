import React, { useState } from 'react';
import Icon from './Icon.jsx';

const fmt = (d) => d.toISOString().slice(0, 10);

function buildPresets() {
  const today = new Date();
  const tom = new Date(today); tom.setDate(today.getDate() + 1);
  const day3 = new Date(today); day3.setDate(today.getDate() + 2);
  return [
    { label: 'วันนี้',  date: fmt(today),  sub: dayName(today) },
    { label: 'พรุ่งนี้', date: fmt(tom),    sub: dayName(tom) },
    { label: 'มะรืน',  date: fmt(day3),   sub: dayName(day3) },
  ];
}

function dayName(d) {
  return ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัส','ศุกร์','เสาร์'][d.getDay()];
}

export default function DateChips({ value, onChange, minDate }) {
  const presets = buildPresets();
  const [showCustom, setShowCustom] = useState(false);
  const isPreset = presets.some((p) => p.date === value);

  return (
    <div className="date-chips">
      {presets.map((p) => (
        <button key={p.date} type="button"
          className={'date-chip' + (value === p.date ? ' active' : '')}
          onClick={() => { onChange(p.date); setShowCustom(false); }}>
          <div className="dc-label">{p.label}</div>
          <div className="dc-sub">{p.sub}</div>
        </button>
      ))}
      <button type="button"
        className={'date-chip date-chip-custom' + ((!isPreset || showCustom) ? ' active' : '')}
        onClick={() => setShowCustom(true)}>
        <Icon name="calendar" size={16} />
        <div className="dc-label">เลือกเอง</div>
      </button>

      {(showCustom || !isPreset) && (
        <input type="date" className="date-custom-input"
          value={value} min={minDate || fmt(new Date())}
          onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}
