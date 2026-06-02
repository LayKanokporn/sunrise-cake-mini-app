import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../api/orderApi.js';
import { sendOrderToChat } from '../liff/liffService.js';
import { saveOrderToTracker } from '../utils/orderTracker.js';
import { useApp } from '../App.jsx';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../components/Toast.jsx';
import { log } from '../utils/logger.js';

export default function Checkout() {
  const nav = useNavigate();
  const toast = useToast();
  const { profile, inClient, customer, setCustomer, cart, setCart } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [extraNote, setExtraNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [autoFilled, setAutoFilled] = useState(false);

  // #2 auto-fill จาก customer ที่บันทึกไว้
  useEffect(() => {
    if (customer && (customer.customerName || customer.phone)) {
      if (!customerName && customer.customerName) setCustomerName(customer.customerName);
      if (!phone && customer.phone) setPhone(customer.phone);
      setAutoFilled(true);
      log.info('Checkout', 'auto-filled from customer');
    } else if (profile?.displayName && !customerName) {
      setCustomerName(profile.displayName);
    }
  }, [customer, profile]);

  if (!cart) {
    return (
      <div className="page">
        <div className="page-head">
          <div className="eyebrow">Your cart</div>
          <h2 className="section-title">ตะกร้ายังว่างอยู่</h2>
        </div>
        <EmptyState
          icon="🛒"
          title="ยังไม่มีรายการในตะกร้า"
          hint="เลือกเค้กที่อยากสั่งจากเมนูของเราได้เลย"
          action={
            <button className="btn btn-primary" onClick={() => nav('/menu')}
              style={{ marginTop: 16 }}>
              <Icon name="cake" size={16} /> ไปที่เมนูเค้ก
            </button>
          }
        />
      </div>
    );
  }

  const validate = () => {
    if (!customerName.trim()) return 'กรุณากรอกชื่อลูกค้า';
    const p = phone.replace(/[-\s]/g, '');
    if (!/^[0-9]{9,10}$/.test(p)) return 'เบอร์โทรต้องเป็นตัวเลข 9-10 หลัก';
    return null;
  };

  const onSubmit = async () => {
    const v = validate();
    if (v) return toast.error(v);
    setSubmitting(true);
    log.info('Checkout:submit', 'start');
    try {
      const cleanPhone = phone.replace(/[-\s]/g, '');
      const payload = {
        lineUserId: profile?.userId || '',
        lineDisplayName: profile?.displayName || '',
        customerName: customerName.trim(),
        phone: cleanPhone,
        menuId: cart.menuId,
        menuName: cart.menuName,
        size: cart.size,
        quantity: cart.quantity,
        cakeText: cart.cakeText,
        pickupDate: cart.pickupDate,
        pickupTime: cart.pickupTime,
        note: [cart.note, extraNote].filter(Boolean).join(' · '),
        totalPrice: cart.totalPrice,
      };
      const res = await orderApi.createOrder(payload);
      log.info('Checkout:submit', 'order success', { orderId: res.orderId });

      // #5 บันทึกออเดอร์เข้า history tracker (localStorage)
      saveOrderToTracker(res.orderId, {
        menuId:     cart.menuId,
        menuName:   cart.menuName,
        menuImage:  cart.menuImage,
        size:       cart.size,
        quantity:   cart.quantity,
        pickupDate: cart.pickupDate,
        pickupTime: cart.pickupTime,
        totalPrice: cart.totalPrice,
      });

      // #2 บันทึกข้อมูลลูกค้าไว้ใช้ครั้งหน้า
      if (profile?.userId) {
        await orderApi.upsertCustomer({
          lineUserId: profile.userId,
          lineDisplayName: profile.displayName,
          customerName: customerName.trim(),
          phone: cleanPhone,
        });
        setCustomer({
          lineUserId: profile.userId,
          customerName: customerName.trim(),
          phone: cleanPhone,
        });
      }

      // #1+#5 ส่ง Flex Receipt เข้า chat OA (ถ้าเปิดใน LINE app)
      const baseUrl = window.location.origin;
      const sendRes = await sendOrderToChat({
        ...payload,
        orderId: res.orderId,
        menuImage: cart.menuImage,
      }, baseUrl);
      if (sendRes.sent) {
        toast.success('ส่งสรุปออเดอร์เข้าแชท LINE แล้ว');
      } else if (inClient) {
        log.warn('Checkout', 'sendOrderToChat skipped', sendRes);
      }

      setCart(null);
      nav('/success', { state: { ...res, payload } });
    } catch (e) {
      log.error('Checkout:submit', e.message);
      toast.error('ส่งออเดอร์ไม่สำเร็จ: ' + e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div className="eyebrow">Checkout</div>
        <h2 className="section-title">ยืนยันออเดอร์</h2>
      </div>

      <div className="cart-row">
        <img src={cart.menuImage} alt={cart.menuName} className="cart-img" />
        <div className="cart-info">
          <div className="cart-name">{cart.menuName}</div>
          <div className="cart-meta">{cart.size} · {cart.quantity} ชิ้น</div>
          {cart.cakeText && (
            <div className="cart-tag">
              <Icon name="sparkle" size={12} /> "{cart.cakeText}"
            </div>
          )}
        </div>
        <div className="cart-price">฿{cart.totalPrice.toLocaleString()}</div>
      </div>

      <button className="link-btn edit-link" onClick={() => nav(`/menu/${cart.menuId}`)}>
        <Icon name="pencil" size={13} /> แก้ไขรายการ
      </button>

      <div className="card-soft">
        <div className="card-title">วันและเวลารับ</div>
        <div className="pickup-info">
          <div className="pickup-row">
            <Icon name="calendar" size={16} />
            <span>{cart.pickupDate}</span>
          </div>
          <div className="pickup-row">
            <Icon name="clock" size={16} />
            <span>{cart.pickupTime}</span>
          </div>
        </div>
      </div>

      <div className="card-soft">
        <div className="card-title">
          ข้อมูลผู้สั่ง
          {autoFilled && (
            <span className="autofill-badge">
              <Icon name="sparkle" size={11} /> ใช้ข้อมูลครั้งก่อน
            </span>
          )}
        </div>
        <label>
          <span className="field-label"><Icon name="user" size={14} /> ชื่อ-นามสกุล</span>
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
        </label>
        <label>
          <span className="field-label"><Icon name="phone" size={14} /> เบอร์โทรติดต่อ</span>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="081-234-5678" />
        </label>
        <label>
          <span className="field-label">หมายเหตุเพิ่มเติม</span>
          <textarea rows="2" value={extraNote} onChange={(e) => setExtraNote(e.target.value)}
            placeholder="เช่น แพ็คของขวัญ / มีการ์ดอวยพร" />
        </label>
      </div>

      <div className="card-soft summary-card">
        <div className="card-title">สรุปยอด</div>
        <div className="sum-row"><span>ราคาเค้ก</span><b>฿{cart.unitPrice.toLocaleString()}</b></div>
        <div className="sum-row"><span>จำนวน</span><b>× {cart.quantity}</b></div>
        <div className="sum-row total"><span>ยอดรวมทั้งหมด</span><b>฿{cart.totalPrice.toLocaleString()}</b></div>
      </div>

      {inClient && (
        <div className="line-hint">
          <Icon name="sparkle" size={14} />
          <span>สรุปออเดอร์จะส่งเข้าแชท LINE ของคุณอัตโนมัติ</span>
        </div>
      )}

      <div style={{ height: 100 }} />

      <div className="sticky-cta">
        <div className="sticky-cta-info">
          <div className="cta-label">ยอดรวม</div>
          <div className="cta-price">฿{cart.totalPrice.toLocaleString()}</div>
        </div>
        <button className="btn btn-primary btn-lg" disabled={submitting} onClick={onSubmit}>
          {submitting ? 'กำลังส่ง...' : (<>ยืนยันออเดอร์ <Icon name="arrowRight" size={16} /></>)}
        </button>
      </div>
    </div>
  );
}
