import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useApp } from '../App.jsx';

const items = [
  { to: '/', icon: 'home', label: 'หน้าแรก', end: true },
  { to: '/menu', icon: 'cake', label: 'เมนู' },
  { to: '/checkout', icon: 'card', label: 'ตะกร้า', cartIndicator: true },
  { to: '/history', icon: 'package', label: 'ประวัติ' },
];

export default function BottomNav() {
  const { cart } = useApp();
  const { pathname } = useLocation();
  // ซ่อนเฉพาะหน้า MenuDetail (sticky CTA แทน)
  const hide = pathname.startsWith('/menu/');
  if (hide) return null;

  return (
    <nav className="bottom-nav">
      {items.map((it) => (
        <NavLink key={it.to} to={it.to} end={it.end}
          className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
          <div className="nav-icon-wrap">
            <Icon name={it.icon} size={22} strokeWidth={1.6} />
            {it.cartIndicator && cart && <span className="nav-dot" />}
          </div>
          <span className="nav-label">{it.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
