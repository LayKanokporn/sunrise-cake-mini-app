import React, { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { getFriendshipStatus } from '../liff/liffService.js';
import { STORE_INFO } from '../config/constants.js';
import { useApp } from '../App.jsx';

const DISMISS_KEY = 'sunrise_follow_oa_dismissed';

/**
 * #3: เช็คว่า user follow Sunrise OA แล้วหรือยัง
 * → ถ้ายัง → แสดง banner เชิญเพิ่มเพื่อนเพื่อรับแจ้งเตือนสถานะ
 */
export default function FollowOABanner({ context = 'default' }) {
  const { inClient } = useApp();
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try { setDismissed(localStorage.getItem(DISMISS_KEY) === '1'); } catch {}
  }, []);

  useEffect(() => {
    if (!inClient || dismissed) return;
    (async () => {
      const res = await getFriendshipStatus();
      if (res.available && res.friendFlag === false) setShow(true);
    })();
  }, [inClient, dismissed]);

  if (!show || dismissed) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch {}
    setDismissed(true);
  };

  return (
    <div className="follow-oa">
      <div className="fo-content">
        <div className="fo-icon">🔔</div>
        <div className="fo-text">
          <div className="fo-title">
            {context === 'success' ? 'เพิ่ม Sunrise เป็นเพื่อน' : 'รับแจ้งเตือนสถานะออเดอร์'}
          </div>
          <div className="fo-sub">
            {context === 'success'
              ? 'รับแจ้งเตือนเมื่อเค้กพร้อม + ส่วนลดพิเศษ'
              : `เพิ่ม ${STORE_INFO.oaBasicId} เป็นเพื่อน เพื่อรับข่าวสารร้าน`}
          </div>
        </div>
        <button className="fo-close" onClick={dismiss} aria-label="ปิด">
          <Icon name="close" size={14} />
        </button>
      </div>
      <a className="fo-cta" href={STORE_INFO.oaAddFriendUrl} target="_blank" rel="noreferrer">
        <Icon name="plus" size={16} strokeWidth={2.5} /> เพิ่มเพื่อน
      </a>
    </div>
  );
}
