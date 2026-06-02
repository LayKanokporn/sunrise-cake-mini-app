import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Confetti from '../components/Confetti.jsx';
import Icon from '../components/Icon.jsx';
import FollowOABanner from '../components/FollowOABanner.jsx';

export default function OrderSuccess() {
  const nav = useNavigate();
  const { state } = useLocation();
  const orderId = state?.orderId || '-';
  const orderStatus = state?.orderStatus || 'New';
  const paymentStatus = state?.paymentStatus || 'Unpaid';
  const total = state?.payload?.totalPrice || 0;

  return (
    <div className="page page-success">
      <Confetti />
      <div className="success-badge">
        <div className="success-ring">
          <Icon name="check" size={40} strokeWidth={2.5} />
        </div>
      </div>
      <h2 className="success-title">ขอบคุณค่ะ</h2>
      <div className="success-sub">รับออเดอร์เรียบร้อยแล้ว · เลย์จะเริ่มทำเค้กให้คุณ</div>

      <div className="order-card">
        <div className="sum-row"><span>เลขออเดอร์</span><b className="mono">{orderId}</b></div>
        <div className="sum-row"><span>สถานะออเดอร์</span><b className="pill pill-new">{orderStatus}</b></div>
        <div className="sum-row"><span>การชำระเงิน</span><b className="pill pill-warn">{paymentStatus}</b></div>
        <div className="sum-row total"><span>ยอดที่ต้องโอน</span><b>฿{total.toLocaleString()}</b></div>
      </div>

      <FollowOABanner context="success" />

      <div className="hint-banner">
        <Icon name="sparkle" size={18} />
        <div>โอนเงินและส่งสลิป เพื่อยืนยันออเดอร์ของคุณ</div>
      </div>

      <div className="cta-stack">
        <button className="btn btn-primary btn-block"
          onClick={() => nav(`/payment/${orderId}`, { state: { orderId, payload: state?.payload } })}>
          <Icon name="card" size={18} /> ชำระเงิน
        </button>
        <button className="btn btn-outline btn-block" onClick={() => nav(`/status/${orderId}`)}>
          <Icon name="package" size={18} /> ดูสถานะออเดอร์
        </button>
        <div className="ghost-links">
          <button className="link-btn" onClick={() => nav('/')}>กลับหน้าแรก</button>
          <span className="dot">·</span>
          <button className="link-btn" onClick={() => nav('/menu')}>ดูเมนูเพิ่ม</button>
        </div>
      </div>
    </div>
  );
}
