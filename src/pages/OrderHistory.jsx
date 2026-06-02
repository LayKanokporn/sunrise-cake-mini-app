import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../api/orderApi.js';
import { useApp } from '../App.jsx';
import { getTrackedOrders, removeFromTracker } from '../utils/orderTracker.js';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import Icon from '../components/Icon.jsx';
import { useToast } from '../components/Toast.jsx';
import { log } from '../utils/logger.js';

const STATUS_PILL = {
  New:         { label: 'รับออเดอร์',    cls: 'pill-new' },
  WaitVerify:  { label: 'รอตรวจสลิป',   cls: 'pill-warn' },
  Paid:        { label: 'ชำระแล้ว',     cls: 'pill-ok' },
  Preparing:   { label: 'กำลังเตรียม',  cls: 'pill-warn' },
  Decorating:  { label: 'กำลังตกแต่ง',  cls: 'pill-warn' },
  Ready:       { label: 'พร้อมรับ',     cls: 'pill-ok' },
  Completed:   { label: 'เสร็จสิ้น',    cls: 'pill-ok' },
};

const today = () => new Date().toISOString().slice(0, 10);

export default function OrderHistory() {
  const nav = useNavigate();
  const toast = useToast();
  const { setCart } = useApp();
  const [searchId, setSearchId] = useState('');
  const [orders, setOrders] = useState([]);  // [{tracked, fresh}]
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tracked = getTrackedOrders();
    log.info('OrderHistory', 'load', { count: tracked.length });
    setOrders(tracked.map((o) => ({ tracked: o, fresh: null, loading: true })));
    setLoading(false);

    // fetch latest status — sequential ทีละตัว ไม่ให้กระแทก server
    tracked.forEach(async (o, i) => {
      try {
        const res = await orderApi.getOrder(o.orderId);
        setOrders((prev) => {
          const copy = [...prev];
          if (copy[i]) {
            copy[i] = {
              ...copy[i],
              fresh: res.success ? res.order : null,
              loading: false,
              notFound: !res.success,
            };
          }
          return copy;
        });
      } catch (e) {
        log.warn('OrderHistory:fetch', e.message);
      }
    });
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    if (searchId.trim()) nav(`/status/${searchId.trim()}`);
  };

  const reorder = (item) => {
    const o = item.tracked;
    const unitPrice = o.quantity ? Math.round(o.totalPrice / o.quantity) : o.totalPrice;
    setCart({
      menuId:     o.menuId,
      menuName:   o.menuName,
      menuImage:  o.menuImage,
      size:       o.size,
      quantity:   o.quantity,
      cakeText:   '',
      pickupDate: today(),
      pickupTime: o.pickupTime || '10:00-12:00',
      note:       '',
      unitPrice,
      totalPrice: o.totalPrice,
    });
    toast.success('เพิ่มเข้าตะกร้าแล้ว');
    nav('/checkout');
  };

  const remove = (orderId) => {
    removeFromTracker(orderId);
    setOrders((prev) => prev.filter((x) => x.tracked.orderId !== orderId));
    toast.info('ลบออกจากประวัติแล้ว');
  };

  return (
    <div className="page">
      <div className="page-head">
        <div className="eyebrow">My orders</div>
        <h2 className="section-title">ประวัติออเดอร์</h2>
      </div>

      <form className="search-bar" onSubmit={onSearch}>
        <Icon name="search" size={18} className="search-icon" />
        <input value={searchId} onChange={(e) => setSearchId(e.target.value)}
          placeholder="ค้นหาด้วยเลขออเดอร์" className="mono" />
        <button className="btn btn-primary" type="submit">ค้น</button>
      </form>

      {loading && <Loading />}

      {!loading && orders.length === 0 && (
        <EmptyState
          icon="📦"
          title="ยังไม่มีประวัติออเดอร์"
          hint="เมื่อสั่งซื้อแล้ว ออเดอร์จะมาปรากฏที่นี่"
          action={
            <button className="btn btn-primary" onClick={() => nav('/menu')}
              style={{ marginTop: 16 }}>
              <Icon name="cake" size={16} /> ดูเมนูเค้ก
            </button>
          }
        />
      )}

      {orders.length > 0 && (
        <div className="history-list">
          {orders.map((item) => {
            const o = item.tracked;
            const f = item.fresh;
            const status = f?.orderStatus || 'New';
            const payment = f?.paymentStatus || 'Unpaid';
            const effective = payment === 'Paid' ? status : payment;
            const pill = STATUS_PILL[effective] || STATUS_PILL.New;

            return (
              <div key={o.orderId} className="history-card">
                <button className="history-main" onClick={() => nav(`/status/${o.orderId}`)}>
                  <img src={o.menuImage} alt={o.menuName} className="history-img" />
                  <div className="history-info">
                    <div className="history-top">
                      <span className="mono history-id">{o.orderId}</span>
                      <span className={'pill ' + pill.cls}>
                        {item.loading ? '...' : pill.label}
                      </span>
                    </div>
                    <div className="history-name">{o.menuName}</div>
                    <div className="history-meta">
                      {o.size} · {o.quantity} ชิ้น · ฿{Number(o.totalPrice).toLocaleString()}
                    </div>
                    <div className="history-date">
                      <Icon name="calendar" size={11} /> รับ {o.pickupDate}
                    </div>
                  </div>
                  <Icon name="arrowRight" size={16} className="history-chevron" />
                </button>
                <div className="history-actions">
                  <button className="history-btn primary" onClick={() => reorder(item)}>
                    <Icon name="plus" size={14} /> สั่งเหมือนเดิม
                  </button>
                  {(payment === 'Unpaid' || !payment) && f && (
                    <button className="history-btn" onClick={() => nav(`/payment/${o.orderId}`)}>
                      <Icon name="card" size={14} /> ชำระ
                    </button>
                  )}
                  <button className="history-btn ghost"
                    onClick={() => { if (confirm('ลบออกจากประวัติ?')) remove(o.orderId); }}>
                    <Icon name="close" size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
