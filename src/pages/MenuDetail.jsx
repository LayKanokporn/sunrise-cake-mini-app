import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { orderApi } from '../api/orderApi.js';
import { useApp } from '../App.jsx';
import Loading from '../components/Loading.jsx';
import Icon from '../components/Icon.jsx';
import DateChips from '../components/DateChips.jsx';
import { useToast } from '../components/Toast.jsx';
import { log } from '../utils/logger.js';

const today = () => new Date().toISOString().slice(0, 10);
const TIME_SLOTS = ['10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00', '18:00-20:00'];

function priceOptions(menu) {
  if (!menu) return [];
  const opts = [];
  if (menu.Price1P) opts.push({ size: '1 ปอนด์', price: Number(menu.Price1P), serves: '4-6 คน' });
  if (menu.Price2P) opts.push({ size: '2 ปอนด์', price: Number(menu.Price2P), serves: '8-10 คน' });
  if (menu.Price3P) opts.push({ size: '3 ปอนด์', price: Number(menu.Price3P), serves: '12-15 คน' });
  return opts;
}

export default function MenuDetail() {
  const nav = useNavigate();
  const { menuId } = useParams();
  const { setCart } = useApp();
  const toast = useToast();

  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cakeText, setCakeText] = useState('');
  const [pickupDate, setPickupDate] = useState(today());
  const [pickupTime, setPickupTime] = useState(TIME_SLOTS[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    log.info('MenuDetail', 'load', { menuId });
    orderApi.getMenus()
      .then((list) => {
        const m = list.find((x) => x.MenuID === menuId);
        setMenu(m);
        const opts = priceOptions(m);
        setSize(opts[0]?.size || '');
      })
      .catch((e) => log.error('MenuDetail', e.message))
      .finally(() => setLoading(false));
  }, [menuId]);

  const opts = useMemo(() => priceOptions(menu), [menu]);
  const unitPrice = opts.find((o) => o.size === size)?.price || opts[0]?.price || 0;
  const totalPrice = unitPrice * quantity;

  const proceed = () => {
    if (!size) return toast.error('กรุณาเลือกขนาด');
    const cartItem = {
      menuId: menu.MenuID,
      menuName: menu.MenuNameTH,
      menuImage: menu.ImageURL,
      size, quantity, cakeText,
      pickupDate, pickupTime, note,
      unitPrice, totalPrice,
    };
    log.info('MenuDetail:proceed', cartItem);
    setCart(cartItem);
    nav('/checkout');
  };

  if (loading) return <div className="page"><Loading /></div>;
  if (!menu) return <div className="page"><div className="empty">ไม่พบเมนูนี้</div></div>;

  return (
    <div className="page page-detail">
      {/* Hero image */}
      <div className="detail-hero">
        <img src={menu.ImageURL} alt={menu.MenuNameTH} />
        {menu.Tag && <span className="detail-tag">{menu.Tag}</span>}
      </div>

      {/* Title section */}
      <div className="detail-title-section">
        <div className="cake-cat">{menu.Category}</div>
        <h1 className="detail-name">{menu.MenuNameTH}</h1>
        <div className="cake-name-en">{menu.MenuNameEN}</div>

        <div className="detail-meta">
          {menu.Rating && (
            <span className="meta-chip">
              <Icon name="star" size={14} /> {menu.Rating}
              <small>({menu.ReviewCount})</small>
            </span>
          )}
          {menu.PrepTime && (
            <span className="meta-chip">
              <Icon name="clock" size={14} /> ทำสด {menu.PrepTime}
            </span>
          )}
        </div>

        <div className="detail-price-row">
          <div className="price-block">
            <span className="price-currency">฿</span>
            <span className="price-num price-num-lg">{(opts[0]?.price || 0).toLocaleString()}</span>
            <span className="price-unit">เริ่มต้น</span>
          </div>
        </div>

        <p className="detail-desc">{menu.Description}</p>

        {menu.Ingredients && (
          <div className="ingredients-box">
            <div className="ing-label">วัตถุดิบหลัก</div>
            <div className="ing-text">{menu.Ingredients}</div>
          </div>
        )}
      </div>

      {/* Customization */}
      <div className="detail-section">
        <div className="detail-section-title">เลือกขนาด</div>
        <div className="size-options">
          {opts.map((o) => (
            <button key={o.size} type="button"
              className={'size-option' + (size === o.size ? ' active' : '')}
              onClick={() => setSize(o.size)}>
              <div className="so-radio">{size === o.size && <Icon name="check" size={14} strokeWidth={3} />}</div>
              <div className="so-info">
                <div className="so-size">{o.size}</div>
                <div className="so-serves">เหมาะกับ {o.serves}</div>
              </div>
              <div className="so-price">฿{o.price.toLocaleString()}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="detail-section">
        <div className="detail-section-title">จำนวน</div>
        <div className="qty-large">
          <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
            <Icon name="minus" size={18} />
          </button>
          <span className="qty-val-lg">{quantity}</span>
          <button type="button" onClick={() => setQuantity(quantity + 1)}>
            <Icon name="plus" size={18} />
          </button>
        </div>
      </div>

      <div className="detail-section">
        <div className="detail-section-title">ข้อความบนหน้าเค้ก <small className="optional">(ถ้ามี)</small></div>
        <input className="detail-input" maxLength={60}
          value={cakeText} onChange={(e) => setCakeText(e.target.value)}
          placeholder="เช่น Happy Birthday Lay" />
      </div>

      <div className="detail-section">
        <div className="detail-section-title">วันรับเค้ก</div>
        <DateChips value={pickupDate} onChange={setPickupDate} minDate={today()} />
      </div>

      <div className="detail-section">
        <div className="detail-section-title">เวลารับ</div>
        <div className="time-chips">
          {TIME_SLOTS.map((t) => (
            <button key={t} type="button"
              className={'time-chip' + (pickupTime === t ? ' active' : '')}
              onClick={() => setPickupTime(t)}>
              <Icon name="clock" size={13} /> {t}
            </button>
          ))}
        </div>
      </div>

      <div className="detail-section">
        <div className="detail-section-title">หมายเหตุพิเศษ <small className="optional">(ถ้ามี)</small></div>
        <textarea className="detail-input" rows="2"
          value={note} onChange={(e) => setNote(e.target.value)}
          placeholder="เช่น ขอหวานน้อย / แพ้ถั่ว" />
      </div>

      <div style={{ height: 100 }} />

      {/* Sticky CTA */}
      <div className="sticky-cta">
        <div className="sticky-cta-info">
          <div className="cta-label">รวม {quantity} ชิ้น</div>
          <div className="cta-price">฿{totalPrice.toLocaleString()}</div>
        </div>
        <button className="btn btn-primary btn-lg" onClick={proceed}>
          ดำเนินการต่อ <Icon name="arrowRight" size={16} />
        </button>
      </div>
    </div>
  );
}
