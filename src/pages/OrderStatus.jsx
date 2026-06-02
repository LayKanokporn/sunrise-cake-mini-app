import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { orderApi } from '../api/orderApi.js';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Icon from '../components/Icon.jsx';
import { useToast } from '../components/Toast.jsx';
import { log } from '../utils/logger.js';

const STEPS = [
  { code: 'New',        label: 'รับออเดอร์',  desc: 'เราได้รับออเดอร์ของคุณแล้ว',   icon: 'pencil' },
  { code: 'WaitVerify', label: 'รอตรวจสลิป', desc: 'รอตรวจสอบการชำระเงิน',         icon: 'search' },
  { code: 'Paid',       label: 'ชำระแล้ว',   desc: 'ยืนยันการชำระเงินเรียบร้อย',    icon: 'card' },
  { code: 'Preparing',  label: 'กำลังเตรียม', desc: 'อบเค้กและเตรียมส่วนผสม',       icon: 'chef' },
  { code: 'Decorating', label: 'กำลังตกแต่ง', desc: 'แต่งหน้าและเขียนข้อความ',     icon: 'sparkle' },
  { code: 'Ready',      label: 'พร้อมรับ',   desc: 'เค้กพร้อมให้คุณรับแล้ว',        icon: 'cake' },
  { code: 'Completed',  label: 'ส่งสำเร็จ',  desc: 'ขอบคุณที่ใช้บริการค่ะ',         icon: 'heart' },
];

const POLL_INTERVAL = 30_000;  // 30 วินาที

function statusToIndex(orderStatus, paymentStatus) {
  if (orderStatus === 'Completed') return 6;
  if (orderStatus === 'Ready') return 5;
  if (orderStatus === 'Decorating') return 4;
  if (orderStatus === 'Preparing') return 3;
  if (paymentStatus === 'Paid') return 2;
  if (paymentStatus === 'WaitVerify') return 1;
  return 0;
}

export default function OrderStatus() {
  const nav = useNavigate();
  const toast = useToast();
  const { orderId: paramId } = useParams();
  const [orderId, setOrderId] = useState(paramId || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const lastStatusRef = useRef(null);

  const fetchOrder = async (id, silent = false) => {
    if (!id) return;
    if (silent) setRefreshing(true);
    else setLoading(true);
    setNotFound(false);
    try {
      const res = await orderApi.getOrder(id);
      if (!res.success) {
        if (!silent) { setNotFound(true); setOrder(null); }
      } else {
        const newStatus = `${res.order.orderStatus}|${res.order.paymentStatus}`;
        // แจ้ง toast ถ้า status เปลี่ยน (เฉพาะ silent poll)
        if (silent && lastStatusRef.current && lastStatusRef.current !== newStatus) {
          const idx = statusToIndex(res.order.orderStatus, res.order.paymentStatus);
          toast.success(`อัปเดต: ${STEPS[idx]?.label}`);
        }
        lastStatusRef.current = newStatus;
        setOrder(res.order);
      }
    } catch (e) {
      log.error('OrderStatus', e.message);
      if (!silent) setNotFound(true);
    } finally {
      if (silent) setRefreshing(false);
      else setLoading(false);
    }
  };

  useEffect(() => { if (paramId) fetchOrder(paramId); }, [paramId]);

  // #2 Auto-refresh polling — ทุก 30 วิ ถ้า tab visible
  useEffect(() => {
    if (!paramId || !order) return;
    if (order.orderStatus === 'Completed') return;  // หยุดเมื่อจบ

    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchOrder(paramId, true);
      }
    }, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [paramId, order?.orderStatus]);

  const onSearch = (e) => {
    e.preventDefault();
    if (orderId.trim()) nav(`/status/${orderId.trim()}`);
  };

  const activeIdx = order ? statusToIndex(order.orderStatus, order.paymentStatus) : -1;
  const currentStep = STEPS[activeIdx];

  return (
    <div className="page">
      <div className="page-head">
        <div className="eyebrow">Track</div>
        <h2 className="section-title">ติดตามออเดอร์</h2>
      </div>

      <form className="search-bar" onSubmit={onSearch}>
        <Icon name="search" size={18} className="search-icon" />
        <input value={orderId} onChange={(e) => setOrderId(e.target.value)}
          placeholder="เลขออเดอร์ เช่น CK-260601-0001" className="mono" />
        <button className="btn btn-primary" type="submit">ค้นหา</button>
      </form>

      {loading && <Loading text="กำลังค้นหาออเดอร์..." />}

      {notFound && !loading && (
        <EmptyState icon="🔍" title="ไม่พบออเดอร์นี้" hint="ตรวจสอบเลขออเดอร์อีกครั้งค่ะ" />
      )}

      {order && (
        <>
          <div className="status-hero">
            <div className="status-hero-eyebrow">
              สถานะปัจจุบัน
              {refreshing && <span className="live-dot" title="กำลังอัปเดต...">●</span>}
              {!refreshing && order.orderStatus !== 'Completed' && <span className="live-idle">●</span>}
            </div>
            <div className="status-hero-label">{currentStep?.label}</div>
            <div className="status-hero-desc">{currentStep?.desc}</div>
            <div className="status-progress">
              <div className="status-progress-bar"
                style={{ width: `${((activeIdx + 1) / STEPS.length) * 100}%` }} />
            </div>
            <div className="status-progress-text">
              ขั้นที่ {activeIdx + 1} จาก {STEPS.length}
              {order.orderStatus !== 'Completed' && (
                <span className="auto-refresh-hint"> · อัปเดตอัตโนมัติทุก 30 วินาที</span>
              )}
            </div>
          </div>

          <div className="order-card">
            <div className="sum-row"><span>เลขออเดอร์</span><b className="mono">{order.orderId}</b></div>
            <div className="sum-row"><span>เมนู</span><b>{order.menuName}</b></div>
            <div className="sum-row"><span>ขนาด × จำนวน</span><b>{order.size} × {order.quantity}</b></div>
            <div className="sum-row"><span>วันรับ</span><b>{order.pickupDate} · {order.pickupTime}</b></div>
            <div className="sum-row total"><span>ยอดรวม</span><b>฿{Number(order.totalPrice || 0).toLocaleString()}</b></div>
          </div>

          <div className="card-soft">
            <div className="card-title">รายละเอียดสถานะ</div>
            <div className="timeline">
              {STEPS.map((s, i) => {
                const done = i < activeIdx;
                const active = i === activeIdx;
                return (
                  <div key={s.code} className={'tl-step' + (done ? ' done' : '') + (active ? ' active' : '')}>
                    <div className="tl-dot">
                      {done ? <Icon name="check" size={14} strokeWidth={2.5} /> : <Icon name={s.icon} size={14} />}
                    </div>
                    <div className="tl-body">
                      <div className="tl-label">{s.label}</div>
                      <div className="tl-desc">{s.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {(order.paymentStatus === 'Unpaid' || !order.paymentStatus) && (
            <button className="btn btn-primary btn-block"
              onClick={() => nav(`/payment/${order.orderId}`)}>
              <Icon name="card" size={18} /> อัปโหลดสลิปการชำระ
            </button>
          )}
        </>
      )}

      {!order && !loading && !notFound && (
        <EmptyState icon="📦"
          title="ค้นหาออเดอร์ของคุณ"
          hint="กรอกเลขออเดอร์ในช่องด้านบนเพื่อตรวจสอบสถานะ" />
      )}
    </div>
  );
}
