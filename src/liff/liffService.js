import liff from '@line/liff';
import { log } from '../utils/logger.js';
import { STORE_INFO } from '../config/constants.js';

const LIFF_ID = import.meta.env.VITE_LIFF_ID;

const GUEST_PROFILE = {
  userId: '', displayName: '', pictureUrl: '', isGuest: true,
};

let _profile = GUEST_PROFILE;
let _inClient = false;
let _initialized = false;

export async function initLiff() {
  log.info('initLiff', 'start', { hasLiffId: !!LIFF_ID });
  if (!LIFF_ID) {
    log.warn('initLiff', 'no LIFF_ID — guest mode');
    return { profile: GUEST_PROFILE, inClient: false };
  }
  try {
    await liff.init({ liffId: LIFF_ID });
    _initialized = true;
    _inClient = liff.isInClient();
    log.info('initLiff', 'inClient check', { inClient: _inClient, os: liff.getOS() });

    if (!liff.isLoggedIn()) {
      log.info('initLiff', 'not logged in — guest mode');
      return { profile: GUEST_PROFILE, inClient: _inClient };
    }
    const p = await liff.getProfile();
    _profile = { ...p, isGuest: false };
    log.info('initLiff', 'success', { userId: p.userId });
    return { profile: _profile, inClient: _inClient };
  } catch (e) {
    log.error('initLiff', e.message, { stack: e.stack });
    return { profile: GUEST_PROFILE, inClient: false };
  }
}

export const getProfile = () => _profile;
export const isInClient = () => _inClient;
export const isInitialized = () => _initialized;

export function closeWindow() {
  try {
    if (_initialized && liff.isInClient && liff.isInClient()) liff.closeWindow();
  } catch (e) { log.warn('closeWindow', e.message); }
}

/**
 * #3: เช็คว่า user follow Sunrise OA แล้วหรือยัง
 * → ถ้ายัง → แสดง banner ให้เพิ่มเพื่อน
 */
export async function getFriendshipStatus() {
  const fn = 'getFriendshipStatus';
  if (!_initialized) return { friendFlag: null, available: false };
  try {
    if (!liff.isApiAvailable('getFriendship')) {
      return { friendFlag: null, available: false };
    }
    const res = await liff.getFriendship();
    log.info(fn, 'success', { friendFlag: res.friendFlag });
    return { friendFlag: !!res.friendFlag, available: true };
  } catch (e) {
    log.warn(fn, e.message);
    return { friendFlag: null, available: false };
  }
}

/**
 * #5: ส่งสรุปออเดอร์เป็น Flex Message Receipt สวยๆ เข้า chat
 * ฟรี ไม่กิน Messaging quota
 */
export async function sendOrderToChat(order, baseUrl) {
  const fn = 'sendOrderToChat';
  log.info(fn, 'start', { orderId: order.orderId });

  if (!_initialized || !_inClient) {
    log.warn(fn, 'skip — not in LINE client');
    return { sent: false, reason: 'not-in-line' };
  }

  try {
    const flex = buildOrderFlex_(order, baseUrl);
    await liff.sendMessages([flex]);
    log.info(fn, 'success');
    return { sent: true };
  } catch (e) {
    log.error(fn, e.message, { stack: e.stack });
    // fallback ส่งเป็น text ถ้า Flex ส่งไม่ได้
    try {
      await liff.sendMessages([{ type: 'text', text: buildOrderText_(order, baseUrl) }]);
      return { sent: true, fallback: 'text' };
    } catch (e2) {
      log.error(fn + ':fallback', e2.message);
      return { sent: false, reason: e2.message };
    }
  }
}

/** สร้าง Flex Message receipt */
function buildOrderFlex_(order, baseUrl) {
  const total = Number(order.totalPrice || 0).toLocaleString();
  return {
    type: 'flex',
    altText: `🍰 ออเดอร์ ${order.orderId} · ฿${total}`,
    contents: {
      type: 'bubble',
      size: 'mega',
      hero: order.menuImage ? {
        type: 'image',
        url: order.menuImage,
        size: 'full',
        aspectRatio: '20:13',
        aspectMode: 'cover',
      } : undefined,
      body: {
        type: 'box', layout: 'vertical', spacing: 'md',
        contents: [
          { type: 'text', text: STORE_INFO.name, weight: 'bold', size: 'sm', color: '#D4A574' },
          { type: 'text', text: order.menuName || 'เค้ก', weight: 'bold', size: 'xl', wrap: true, color: '#3D1B2C' },
          { type: 'text', text: `${order.size} × ${order.quantity}`, size: 'sm', color: '#8F7A72' },
          ...(order.cakeText ? [{
            type: 'box', layout: 'baseline', margin: 'md',
            contents: [
              { type: 'text', text: 'ข้อความ:', flex: 0, size: 'xs', color: '#8F7A72' },
              { type: 'text', text: `"${order.cakeText}"`, flex: 1, size: 'xs', color: '#3D1B2C', margin: 'sm', wrap: true },
            ],
          }] : []),
          { type: 'separator', margin: 'lg' },
          {
            type: 'box', layout: 'vertical', spacing: 'sm', margin: 'lg',
            contents: [
              detailRow_('เลขออเดอร์', order.orderId),
              detailRow_('วันรับ', `${order.pickupDate} · ${order.pickupTime}`),
              detailRow_('ผู้สั่ง', order.customerName || ''),
            ],
          },
          { type: 'separator', margin: 'lg' },
          {
            type: 'box', layout: 'horizontal', margin: 'lg', alignItems: 'center',
            contents: [
              { type: 'text', text: 'ยอดรวม', size: 'sm', color: '#8F7A72', flex: 1 },
              { type: 'text', text: `฿${total}`, weight: 'bold', size: 'xxl', color: '#3D1B2C', align: 'end' },
            ],
          },
        ],
      },
      footer: {
        type: 'box', layout: 'vertical', spacing: 'sm',
        contents: [
          {
            type: 'button', style: 'primary', color: '#E5A341', height: 'sm',
            action: { type: 'uri', label: '💳 ชำระเงิน', uri: `${baseUrl}/payment/${order.orderId}` },
          },
          {
            type: 'button', style: 'secondary', height: 'sm',
            action: { type: 'uri', label: '📦 ดูสถานะออเดอร์', uri: `${baseUrl}/status/${order.orderId}` },
          },
          {
            type: 'box', layout: 'horizontal', margin: 'md', spacing: 'sm',
            contents: [
              {
                type: 'button', style: 'link', height: 'sm', flex: 1,
                action: { type: 'uri', label: '📞 โทรร้าน', uri: STORE_INFO.phoneTel },
              },
              {
                type: 'button', style: 'link', height: 'sm', flex: 1,
                action: { type: 'uri', label: '🗺 แผนที่', uri: STORE_INFO.mapsUrl },
              },
            ],
          },
        ],
      },
    },
  };
}

function detailRow_(label, value) {
  return {
    type: 'box', layout: 'baseline', spacing: 'sm',
    contents: [
      { type: 'text', text: label, color: '#8F7A72', size: 'sm', flex: 2 },
      { type: 'text', text: String(value || '-'), color: '#3D1B2C', size: 'sm', flex: 4, wrap: true },
    ],
  };
}

/** Text fallback ถ้า Flex ส่งไม่ได้ */
function buildOrderText_(order, baseUrl) {
  return [
    '🍰 ขอบคุณค่ะ — รับออเดอร์เรียบร้อย',
    '',
    `เลขออเดอร์: ${order.orderId}`,
    `เมนู: ${order.menuName}`,
    `ขนาด: ${order.size} × ${order.quantity}`,
    order.cakeText ? `ข้อความ: "${order.cakeText}"` : null,
    `วันรับ: ${order.pickupDate} · ${order.pickupTime}`,
    `ยอดรวม: ฿${Number(order.totalPrice).toLocaleString()}`,
    '',
    `🔗 ดูสถานะ: ${baseUrl}/status/${order.orderId}`,
    '',
    `— ${STORE_INFO.name} —`,
  ].filter(Boolean).join('\n');
}

/** Phase 2: แชร์เมนูให้เพื่อน (เตรียมไว้) */
export async function shareMenu(menu, baseUrl) {
  if (!_initialized || !liff.isApiAvailable('shareTargetPicker')) {
    return { shared: false, reason: 'not-available' };
  }
  try {
    await liff.shareTargetPicker([{
      type: 'text',
      text: `แนะนำ ${menu.MenuNameTH} จาก ${STORE_INFO.name}\nเริ่ม ฿${menu.Price1P}\n${baseUrl}/menu/${menu.MenuID}`,
    }]);
    return { shared: true };
  } catch (e) {
    log.error('shareMenu', e.message);
    return { shared: false, reason: e.message };
  }
}
