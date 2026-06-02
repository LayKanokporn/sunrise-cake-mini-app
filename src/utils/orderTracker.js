/**
 * เก็บ orderId + รายละเอียดของออเดอร์ที่สร้างจากเครื่องนี้
 * เพื่อแสดงในหน้า Order History แม้ไม่มี LIFF
 */
import { log } from './logger.js';

const KEY = 'sunrise_recent_orders';
const MAX = 20;

export function saveOrderToTracker(orderId, summary) {
  try {
    const list = getTrackedOrders();
    const filtered = list.filter((o) => o.orderId !== orderId);
    filtered.unshift({
      orderId,
      ...summary,
      savedAt: new Date().toISOString(),
    });
    const trimmed = filtered.slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(trimmed));
    log.info('orderTracker:save', 'tracked', { orderId });
  } catch (e) {
    log.warn('orderTracker:save', e.message);
  }
}

export function getTrackedOrders() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function removeFromTracker(orderId) {
  try {
    const list = getTrackedOrders().filter((o) => o.orderId !== orderId);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}

export function clearTracker() {
  try { localStorage.removeItem(KEY); } catch {}
}
