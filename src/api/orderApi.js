import { log } from '../utils/logger.js';

const API_URL = import.meta.env.VITE_API_URL;
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || !API_URL;

// === รูปเค้ก ===
const CAKE_IMG = {
  M001: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&auto=format&fit=crop',
  M002: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop',
  M003: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=800&auto=format&fit=crop',
  M008: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=800&auto=format&fit=crop',
};

const MOCK_MENUS = [
  {
    MenuID: 'M001', Category: 'เค้กวันเกิด',
    MenuNameTH: 'สตรอว์เบอร์รี่ครีมสด', MenuNameEN: 'Strawberry Shortcake',
    Price1P: 799, Price2P: 1099, Price3P: 1399,
    ImageURL: CAKE_IMG.M001,
    Description: 'เค้กชั้นเนื้อนุ่มสีชมพูพาสเทล สอดไส้ครีมสดและสตรอว์เบอร์รี่สดผลโต ตกแต่งหน้าด้วยผลไม้สดทั้งลูก เหมาะกับวันพิเศษและเป็นของขวัญ',
    Ingredients: 'แป้งเค้กญี่ปุ่น · สตรอว์เบอร์รี่สด · ครีมสดนำเข้า · น้ำตาลทรายขาว · ไข่ไก่สด',
    PrepTime: '24 ชม.',
    Rating: 4.9, ReviewCount: 128,
    Tag: 'Best Seller',
    IsActive: true,
  },
  {
    MenuID: 'M002', Category: 'เค้กวันเกิด',
    MenuNameTH: 'ช็อกโกแลตครีมสด', MenuNameEN: 'Chocolate Fresh Cream',
    Price1P: 799, Price2P: 1099, Price3P: 1399,
    ImageURL: CAKE_IMG.M002,
    Description: 'เค้กช็อกโกแลตเข้มข้น 70% Cacao เนื้อนุ่มชุ่มฉ่ำ แทรกระหว่างชั้นด้วยครีมสดวานิลลา หอมหวานกำลังดี เหมาะกับสายช็อกโกแลตทุกคน',
    Ingredients: 'ดาร์กช็อกโกแลตเบลเยี่ยม · ผงโกโก้พรีเมียม · ครีมสด · เนยฝรั่งเศส',
    PrepTime: '24 ชม.',
    Rating: 4.8, ReviewCount: 96,
    Tag: 'Popular',
    IsActive: true,
  },
  {
    MenuID: 'M003', Category: 'เค้กวันเกิด',
    MenuNameTH: 'มะพร้าวครีมสด', MenuNameEN: 'Young Coconut Fresh Cream',
    Price1P: 799, Price2P: 1099, Price3P: 1399,
    ImageURL: CAKE_IMG.M003,
    Description: 'เค้กมะพร้าวอ่อนสดใหม่ เนื้อเค้กหอมกะทิ สอดไส้มะพร้าวอ่อนเส้นใหญ่และครีมสด ตกแต่งด้วยมะพร้าวขูดคั่ว หอมละมุนไม่หวานเลี่ยน',
    Ingredients: 'มะพร้าวอ่อนน้ำหอม · กะทิคั้นสด · แป้งเค้ก · ครีมสด · มะพร้าวขูดคั่ว',
    PrepTime: '24 ชม.',
    Rating: 4.9, ReviewCount: 74,
    Tag: '',
    IsActive: true,
  },
  {
    MenuID: 'M008', Category: 'เซตรวมรส',
    MenuNameTH: 'เซตรวมรส 9 ชิ้น', MenuNameEN: 'Mix Cake Set 9 pcs',
    Price1P: 1161, Price2P: '', Price3P: '',
    ImageURL: CAKE_IMG.M008,
    Description: 'เซตเค้กรวม 9 ชิ้น พร้อมกล่องของขวัญสวย เหมาะเป็นของฝากหรือของขวัญในโอกาสพิเศษ เลือกรสได้ 3 รส รสละ 3 ชิ้น',
    Ingredients: 'เค้กรสสตรอว์เบอร์รี่ · ช็อกโกแลต · วานิลลา (เลือกเปลี่ยนได้)',
    PrepTime: '48 ชม.',
    Rating: 5.0, ReviewCount: 42,
    Tag: 'Gift Set',
    IsActive: true,
  },
];

const MOCK_ORDERS = {};

// Mock customer store + localStorage persist (สำหรับ mock mode)
const CUSTOMER_LS_KEY = 'sunrise_mock_customers';
function loadMockCustomers() {
  try { return JSON.parse(localStorage.getItem(CUSTOMER_LS_KEY) || '{}'); }
  catch { return {}; }
}
function saveMockCustomers(map) {
  try { localStorage.setItem(CUSTOMER_LS_KEY, JSON.stringify(map)); } catch {}
}

async function httpGet(action, params = {}) {
  const fn = `GET:${action}`;
  log.info(fn, 'start', params);
  const qs = new URLSearchParams({ action, ...params }).toString();
  const res = await fetch(`${API_URL}?${qs}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  log.info(fn, 'success', { success: data.success });
  return data;
}

async function httpPost(body) {
  const fn = `POST:${body.action}`;
  log.info(fn, 'start');
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  log.info(fn, 'success', { success: data.success });
  return data;
}

function mockOrderId() {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const seq = String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0');
  return `CK-${yy}${mm}${dd}-${seq}`;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const orderApi = {
  async getMenus() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      return MOCK_MENUS.filter((m) => m.IsActive);
    }
    try {
      const data = await httpGet('getMenus');
      const menus = (data.menus || []).map((m) => ({
        ...m, ImageURL: m.ImageURL || CAKE_IMG[m.MenuID] || '',
      }));
      return menus.filter((m) => m.IsActive);
    } catch (e) {
      log.error('getMenus', e.message);
      log.warn('getMenus', 'fallback to mock');
      return MOCK_MENUS.filter((m) => m.IsActive);
    }
  },

  async createOrder(orderData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 500));
      const orderId = mockOrderId();
      MOCK_ORDERS[orderId] = {
        ...orderData, orderId, orderStatus: 'New', paymentStatus: 'Unpaid',
        createdAt: new Date().toISOString(),
      };
      return { success: true, orderId, orderStatus: 'New', paymentStatus: 'Unpaid' };
    }
    const data = await httpPost({ action: 'createOrder', ...orderData });
    if (!data.success) throw new Error(data.message || 'createOrder failed');
    return data;
  },

  async uploadSlip(orderId, file, note = '') {
    const fn = 'uploadSlip';
    log.info(fn, 'start', { orderId, name: file.name, size: file.size });
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 700));
      if (MOCK_ORDERS[orderId]) {
        MOCK_ORDERS[orderId].paymentStatus = 'WaitVerify';
        MOCK_ORDERS[orderId].slipURL = 'mock://slip/' + file.name;
      }
      return { success: true, slipURL: 'mock://slip/' + file.name, paymentStatus: 'WaitVerify' };
    }
    try {
      const base64 = await fileToBase64(file);
      const data = await httpPost({
        action: 'uploadSlip', orderId,
        fileName: file.name, mimeType: file.type, fileBase64: base64, note,
      });
      if (!data.success) throw new Error(data.message || 'uploadSlip failed');
      return data;
    } catch (e) {
      log.error(fn, e.message, { stack: e.stack });
      throw e;
    }
  },

  /**
   * #2: ดึงข้อมูลลูกค้าเก่าจาก lineUserId เพื่อ auto-fill
   * ครั้งแรก → ไม่มี → return null
   * ครั้งที่ 2+ → return { customerName, phone, ... }
   */
  async getCustomer(lineUserId) {
    if (!lineUserId) return { success: true, customer: null };
    const fn = 'getCustomer';
    if (USE_MOCK) {
      const map = loadMockCustomers();
      const c = map[lineUserId] || null;
      log.info(fn, 'mock', { found: !!c });
      return { success: true, customer: c };
    }
    try {
      const data = await httpGet('getCustomer', { lineUserId });
      return data;
    } catch (e) {
      log.error(fn, e.message);
      return { success: true, customer: null };
    }
  },

  /**
   * บันทึก/อัปเดต customer หลังสั่งสำเร็จ
   */
  async upsertCustomer(customer) {
    if (!customer.lineUserId) return { success: true };
    const fn = 'upsertCustomer';
    if (USE_MOCK) {
      const map = loadMockCustomers();
      map[customer.lineUserId] = {
        ...map[customer.lineUserId],
        ...customer,
        updatedAt: new Date().toISOString(),
      };
      saveMockCustomers(map);
      log.info(fn, 'mock saved', { lineUserId: customer.lineUserId });
      return { success: true };
    }
    try {
      return await httpPost({ action: 'upsertCustomer', ...customer });
    } catch (e) {
      log.error(fn, e.message);
      return { success: false, message: e.message };
    }
  },

  async getOrder(orderId) {
    if (USE_MOCK) {
      const o = MOCK_ORDERS[orderId];
      if (!o) return { success: false, message: 'ไม่พบออเดอร์' };
      return { success: true, order: o };
    }
    const data = await httpGet('getOrder', { orderId });
    if (!data.success) throw new Error(data.message || 'getOrder failed');
    return data;
  },
};
