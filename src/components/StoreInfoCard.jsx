import React from 'react';
import Icon from './Icon.jsx';
import { STORE_INFO } from '../config/constants.js';

/**
 * #2: ข้อมูลร้าน + ปุ่มเปิด Maps / โทร / แชท OA
 * คลิกแล้วเปิด native app ทันที (ใช้ใน LINE หรือ browser ก็ได้)
 */
export default function StoreInfoCard() {
  return (
    <div className="store-info">
      <div className="store-info-head">
        <Icon name="sparkle" size={16} />
        <span>มารับเค้กที่ร้าน หรือติดต่อสอบถาม</span>
      </div>
      <div className="store-info-actions">
        <a className="si-btn" href={STORE_INFO.mapsUrl} target="_blank" rel="noreferrer">
          <span className="si-icon si-maps">🗺</span>
          <div>
            <div className="si-title">แผนที่</div>
            <div className="si-sub">Google Maps</div>
          </div>
        </a>
        <a className="si-btn" href={STORE_INFO.phoneTel}>
          <span className="si-icon si-call">📞</span>
          <div>
            <div className="si-title">โทรร้าน</div>
            <div className="si-sub">{STORE_INFO.phone}</div>
          </div>
        </a>
        <a className="si-btn" href={STORE_INFO.oaChatUrl} target="_blank" rel="noreferrer">
          <span className="si-icon si-chat">💬</span>
          <div>
            <div className="si-title">แชท LINE</div>
            <div className="si-sub">{STORE_INFO.oaBasicId}</div>
          </div>
        </a>
      </div>
      <div className="store-info-hours">
        <Icon name="clock" size={12} /> {STORE_INFO.openHours}
      </div>
    </div>
  );
}
