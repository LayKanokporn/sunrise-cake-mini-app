import React, { useEffect, useState, createContext, useContext } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import Loading from './components/Loading.jsx';
import { ToastProvider } from './components/Toast.jsx';
import Home from './pages/Home.jsx';
import Menu from './pages/Menu.jsx';
import MenuDetail from './pages/MenuDetail.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import PaymentUpload from './pages/PaymentUpload.jsx';
import OrderStatus from './pages/OrderStatus.jsx';
import OrderHistory from './pages/OrderHistory.jsx';
import { initLiff } from './liff/liffService.js';
import { orderApi } from './api/orderApi.js';
import { log } from './utils/logger.js';

export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  const [profile, setProfile] = useState(null);
  const [inClient, setInClient] = useState(false);
  const [customer, setCustomer] = useState(null);  // #2 saved customer info
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    log.info('App', 'mount');
    initLiff()
      .then(async ({ profile: p, inClient: ic }) => {
        setProfile(p);
        setInClient(ic);
        // #2 auto-fetch saved customer profile
        if (p?.userId) {
          const res = await orderApi.getCustomer(p.userId);
          if (res.success && res.customer) {
            log.info('App', 'auto-filled customer', { phone: !!res.customer.phone });
            setCustomer(res.customer);
          }
        }
      })
      .catch((e) => log.error('App:init', e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="app-shell splash-shell"><Loading text="กำลังเปิดร้าน..." /></div>;

  return (
    <AppContext.Provider value={{ profile, inClient, customer, setCustomer, cart, setCart }}>
      <ToastProvider>
        <div className="app-shell">
          <ScrollToTop />
          <Header />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/menu/:menuId" element={<MenuDetail />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/success" element={<OrderSuccess />} />
              <Route path="/payment" element={<PaymentUpload />} />
              <Route path="/payment/:orderId" element={<PaymentUpload />} />
              <Route path="/status" element={<OrderStatus />} />
              <Route path="/status/:orderId" element={<OrderStatus />} />
              <Route path="/history" element={<OrderHistory />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <BottomNav />
        </div>
      </ToastProvider>
    </AppContext.Provider>
  );
}
