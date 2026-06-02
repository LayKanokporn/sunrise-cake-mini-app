import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../api/orderApi.js';
import { SkeletonGrid } from '../components/Skeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Icon from '../components/Icon.jsx';
import { log } from '../utils/logger.js';

export default function Menu() {
  const nav = useNavigate();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState('ทั้งหมด');

  useEffect(() => {
    log.info('Menu', 'load');
    orderApi.getMenus()
      .then(setMenus)
      .catch((e) => log.error('Menu', e.message))
      .finally(() => setLoading(false));
  }, []);

  const cats = useMemo(() => ['ทั้งหมด', ...new Set(menus.map((m) => m.Category))], [menus]);
  const filtered = activeCat === 'ทั้งหมด' ? menus : menus.filter((m) => m.Category === activeCat);
  const pick = (menu) => nav(`/menu/${menu.MenuID}`);

  return (
    <div className="page">
      <div className="page-head">
        <div className="eyebrow">Our menu</div>
        <h2 className="section-title">เลือกเค้กของคุณ</h2>
      </div>

      <div className="cat-tabs">
        {cats.map((c) => (
          <button key={c}
            className={'cat-tab' + (c === activeCat ? ' active' : '')}
            onClick={() => setActiveCat(c)}>{c}</button>
        ))}
      </div>

      {loading ? (
        <SkeletonGrid count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState icon="🍰" title="ยังไม่มีเมนูในหมวดนี้" hint="ลองเลือกหมวดอื่นค่ะ" />
      ) : (
        <div className="menu-list">
          {filtered.map((m) => (
            <button key={m.MenuID} className="menu-row" onClick={() => pick(m)}>
              <div className="menu-row-img">
                <img src={m.ImageURL} alt={m.MenuNameTH} loading="lazy" />
                {m.Tag && <span className="row-tag">{m.Tag}</span>}
              </div>
              <div className="menu-row-body">
                <div className="cake-cat">{m.Category}</div>
                <div className="menu-row-name">{m.MenuNameTH}</div>
                <div className="cake-name-en">{m.MenuNameEN}</div>
                <div className="menu-row-desc">{m.Description}</div>
                <div className="menu-row-meta">
                  {m.Rating && (
                    <span className="meta-mini">
                      <Icon name="star" size={11} /> {m.Rating} <small>({m.ReviewCount})</small>
                    </span>
                  )}
                  {m.PrepTime && (
                    <span className="meta-mini">
                      <Icon name="clock" size={11} /> {m.PrepTime}
                    </span>
                  )}
                </div>
                <div className="menu-row-bottom">
                  <div className="price-block">
                    <span className="price-currency">฿</span>
                    <span className="price-num">{Number(m.Price1P).toLocaleString()}</span>
                    <span className="price-unit">เริ่มต้น</span>
                  </div>
                  <span className="btn-plus"><Icon name="plus" size={16} /></span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
