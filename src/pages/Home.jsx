import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../api/orderApi.js';
import { useApp } from '../App.jsx';
import CakeCard from '../components/CakeCard.jsx';
import { SkeletonGrid } from '../components/Skeleton.jsx';
import Icon from '../components/Icon.jsx';
import InLineBanner from '../components/InLineBanner.jsx';
import StoreInfoCard from '../components/StoreInfoCard.jsx';
import { log } from '../utils/logger.js';

export default function Home() {
  const nav = useNavigate();
  const { profile } = useApp();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    log.info('Home', 'load featured');
    orderApi.getMenus()
      .then((all) => setFeatured(all.slice(0, 4)))
      .catch((e) => log.error('Home', e.message))
      .finally(() => setLoading(false));
  }, []);

  const pick = (menu) => nav(`/menu/${menu.MenuID}`);
  const greet = profile?.displayName ? profile.displayName : 'คุณลูกค้า';

  return (
    <div className="page page-home">
      <InLineBanner />
      <section className="hero">
        <div className="hero-bg">
          <img src="https://images.unsplash.com/photo-1557925923-cd4648e211a0?w=900&auto=format&fit=crop" alt="" />
          <div className="hero-bg-shade" />
        </div>
        <div className="hero-content">
          <div className="hero-eyebrow">สวัสดีค่ะ คุณ {greet}</div>
          <h1 className="hero-title">เค้กของวัน<br /><em>พิเศษ</em></h1>
          <p className="hero-tagline">โฮมเมด · สดใหม่ทุกวัน · ทำด้วยใจ</p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => nav('/menu')}>
              ดูเมนูเค้ก <Icon name="arrowRight" size={16} />
            </button>
          </div>
        </div>
      </section>

      <section className="feature-strip">
        <div className="fs-item">
          <Icon name="sparkle" size={20} />
          <div>
            <div className="fs-title">สั่งทำพิเศษ</div>
            <div className="fs-sub">ใส่ข้อความบนเค้กได้</div>
          </div>
        </div>
        <div className="fs-item">
          <Icon name="truck" size={20} />
          <div>
            <div className="fs-title">รับเองหรือส่ง</div>
            <div className="fs-sub">เลือกได้ตามสะดวก</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">Best of the bakery</div>
            <h2 className="section-title">เมนูแนะนำ</h2>
          </div>
          <button className="link-btn" onClick={() => nav('/menu')}>
            ดูทั้งหมด <Icon name="arrowRight" size={14} />
          </button>
        </div>
        {loading
          ? <SkeletonGrid count={4} />
          : (
            <div className="cake-grid">
              {featured.map((m) => <CakeCard key={m.MenuID} menu={m} onSelect={pick} />)}
            </div>
          )
        }
      </section>

      <StoreInfoCard />

      <section className="story-card">
        <div className="story-emoji">🌅</div>
        <div className="story-body">
          <div className="eyebrow">Our story</div>
          <div className="story-title">เค้กโฮมเมด อบอุ่นเหมือนแสงแรกของวัน</div>
          <div className="story-text">ทุกชิ้นทำสดใหม่ ใส่ใจทุกขั้นตอน เพื่อทำให้วันพิเศษของคุณหวานยิ่งขึ้น</div>
        </div>
      </section>
    </div>
  );
}
