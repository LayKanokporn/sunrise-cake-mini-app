import React from 'react';
import Icon from './Icon.jsx';

const FALLBACK = 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&auto=format&fit=crop';

export default function CakeCard({ menu, onSelect }) {
  const startPrice = Number(menu.Price1P) || 0;
  const img = menu.ImageURL || FALLBACK;
  return (
    <button type="button" className="cake-card" onClick={() => onSelect?.(menu)}>
      <div className="cake-img">
        <img src={img} alt={menu.MenuNameTH} loading="lazy" />
        {menu.Tag && <span className="card-tag">{menu.Tag}</span>}
        <div className="cake-img-overlay" />
      </div>
      <div className="cake-body">
        <div className="cake-cat">{menu.Category}</div>
        <div className="cake-name">{menu.MenuNameTH}</div>
        <div className="cake-name-en">{menu.MenuNameEN}</div>
        {menu.Rating && (
          <div className="card-rating">
            <Icon name="star" size={11} /> <span>{menu.Rating}</span>
            <small>({menu.ReviewCount})</small>
          </div>
        )}
        <div className="cake-bottom">
          <div className="price-block">
            <span className="price-currency">฿</span>
            <span className="price-num">{startPrice.toLocaleString()}</span>
            <span className="price-unit">เริ่ม</span>
          </div>
          <span className="btn-plus"><Icon name="plus" size={16} /></span>
        </div>
      </div>
    </button>
  );
}
