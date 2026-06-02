import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../App.jsx';
import Icon from './Icon.jsx';

const TITLES = {
  '/': null,
  '/menu': 'เมนูเค้ก',
  '/order': 'สั่งเค้ก',
  '/success': 'ออเดอร์สำเร็จ',
  '/payment': 'ชำระเงิน',
  '/status': 'ติดตามออเดอร์',
};

function titleFor(pathname) {
  if (TITLES[pathname] !== undefined) return TITLES[pathname];
  if (pathname.startsWith('/payment')) return 'ชำระเงิน';
  if (pathname.startsWith('/status')) return 'ติดตามออเดอร์';
  if (pathname.startsWith('/menu/')) return 'รายละเอียดเค้ก';
  if (pathname === '/checkout') return 'ยืนยันออเดอร์';
  if (pathname === '/history') return 'ประวัติออเดอร์';
  if (pathname.startsWith('/order')) return 'สั่งเค้ก';
  return null;
}

export default function Header() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const { profile } = useApp();
  const title = titleFor(pathname);
  const isHome = pathname === '/';

  return (
    <header className={'header' + (isHome ? ' header-home' : '')}>
      {!isHome && (
        <button className="icon-btn" onClick={() => nav(-1)} aria-label="ย้อนกลับ">
          <Icon name="arrowLeft" size={22} />
        </button>
      )}
      <div className="header-center">
        {isHome ? (
          <>
            <div className="brand-mark">
              <span className="brand-sun">☀</span>
              <div>
                <div className="brand-name">SUNRISE</div>
                <div className="brand-sub">cake cafe · est.2024</div>
              </div>
            </div>
          </>
        ) : (
          <div className="header-title">{title}</div>
        )}
      </div>
      <div className="header-right">
        {profile && !profile.isGuest && profile.pictureUrl ? (
          <img src={profile.pictureUrl} alt="" className="avatar" />
        ) : (
          <div className="avatar avatar-placeholder">
            <Icon name="user" size={18} />
          </div>
        )}
      </div>
    </header>
  );
}
