import React, { useState, useEffect } from 'react';
import Icon from './Icon.jsx';
import { useApp } from '../App.jsx';

const DISMISS_KEY = 'sunrise_inline_banner_dismissed';

/**
 * #5: Banner เตือนให้เปิดใน LINE app
 * แสดงเฉพาะตอนเปิดผ่าน browser ภายนอก (ไม่ใช่ LIFF in-client)
 */
export default function InLineBanner() {
  const { inClient, profile } = useApp();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try { setDismissed(localStorage.getItem(DISMISS_KEY) === '1'); } catch {}
  }, []);

  // ไม่แสดงเมื่อ: อยู่ใน LINE app อยู่แล้ว / ผู้ใช้ปิดไปแล้ว
  if (inClient || dismissed) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch {}
    setDismissed(true);
  };

  return (
    <div className="inline-banner">
      <div className="ib-icon">💬</div>
      <div className="ib-text">
        <div className="ib-title">เปิดใน LINE เพื่อประสบการณ์ที่ดีกว่า</div>
        <div className="ib-sub">
          {profile?.isGuest
            ? 'ติดตามออเดอร์อัตโนมัติ · auto-fill ข้อมูล'
            : 'ส่งสรุปออเดอร์เข้าแชทอัตโนมัติ'}
        </div>
      </div>
      <button className="ib-close" onClick={dismiss} aria-label="ปิด">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
