# Sunrise Cake Cafe — LINE Mini App

![React](https://img.shields.io/badge/React-61dafb?logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white) ![LINE LIFF](https://img.shields.io/badge/LINE_LIFF-06c755?logo=line&logoColor=white) ![Google Apps Script](https://img.shields.io/badge/Apps_Script-4285f4?logo=google&logoColor=white)

ระบบรับออเดอร์เค้กผ่าน LINE OA ของร้าน SUNRISE CAKE CAFE
React + Vite + LIFF + Google Apps Script + Google Sheet · Host บน Vercel

## Stack
- React 18 + Vite 5
- React Router 6
- @line/liff
- Backend: Google Apps Script Web App
- Database: Google Sheet (`Sunrise_Cake_Order_System`)

## 1) ติดตั้ง

```bash
npm install
```

## 2) ตั้งค่า `.env`

คัดลอกจาก `.env.example` แล้วใส่ค่า:

```env
VITE_API_URL=https://script.google.com/macros/s/xxxxxxxx/exec
VITE_LIFF_ID=
VITE_USE_MOCK=true
```

- ตอนยังไม่มี Apps Script / LIFF → `VITE_USE_MOCK=true` (ใช้ mock data)
- เมื่อ Apps Script พร้อม → `VITE_USE_MOCK=false` + ใส่ `VITE_API_URL`
- LIFF ID ใส่ทีหลังหลังสร้าง LIFF บน LINE Developers (ไม่ใส่ก็รันได้ — เข้า guest mode)

## 3) รันในเครื่อง

```bash
npm run dev
```

เปิด http://localhost:5173 — ทดสอบครบ flow: Home → Menu → OrderForm → Success

## 4) Build

```bash
npm run build      # → dist/
npm run preview    # ทดสอบ build ก่อน deploy
```

## 5) Deploy บน Vercel

1. push โปรเจกต์ขึ้น GitHub
2. เข้า [vercel.com](https://vercel.com) → Import Project
3. Framework Preset: **Vite** (auto-detect)
4. Environment Variables — ใส่ `VITE_API_URL`, `VITE_LIFF_ID`, `VITE_USE_MOCK=false`
5. Deploy → ได้ URL เช่น `https://sunrise-cake-mini-app.vercel.app`

## 6) สร้าง LIFF + ผูกกับ Rich Menu

1. [LINE Developers Console](https://developers.line.biz) → Provider → Channel (Messaging API)
2. **LIFF** tab → Add → ใส่ Endpoint URL = Vercel URL → ได้ `LIFF ID`
3. กลับมาใส่ `VITE_LIFF_ID` ใน Vercel ENV → redeploy
4. ใน OA → Rich Menu → ปุ่ม "สั่งเค้ก" → Link → `https://liff.line.me/{LIFF_ID}`

## โครงโปรเจกต์

```
sunrise-cake-mini-app/
├── src/
│   ├── main.jsx, App.jsx
│   ├── api/orderApi.js        getMenus / createOrder / getOrder + mock
│   ├── liff/liffService.js    init + getProfile + guest mode fallback
│   ├── pages/                 Home, Menu, OrderForm, OrderSuccess
│   ├── components/            Header, BottomNav, CakeCard, Loading
│   ├── utils/logger.js        centralized logger (INFO/WARN/ERROR/TRACE)
│   └── styles/main.css        warm bakery theme · mobile-first 430px
└── .env.example
```

## API contract (Apps Script ต้อง implement)

**GET** `?action=getMenus` → `{ success, menus: Menu[] }`

**POST** `createOrder` body:
```json
{ "action": "createOrder", "lineUserId": "...", "lineDisplayName": "...",
  "customerName": "...", "phone": "...", "menuId": "M001", "menuName": "...",
  "size": "1 ปอนด์", "quantity": 1, "cakeText": "...",
  "pickupDate": "2026-06-05", "pickupTime": "10:00-12:00",
  "note": "...", "totalPrice": 799 }
```
→ `{ success, orderId: "CK-YYMMDD-XXXX", orderStatus: "New", paymentStatus: "Unpaid" }`

**POST** `uploadSlip` body:
```json
{ "action": "uploadSlip", "orderId": "CK-260601-0001",
  "fileName": "slip.jpg", "mimeType": "image/jpeg",
  "fileBase64": "...", "note": "" }
```
→ `{ success, slipURL, paymentStatus: "WaitVerify" }`

**GET** `?action=getOrder&orderId=CK-...` → `{ success, order: {...} }`

## Status flow
`New` → `WaitVerify` (อัปสลิปแล้ว) → `Paid` → `Preparing` → `Decorating` → `Ready` → `Completed`

## Sheet: `Sunrise_Cake_Order_System` (ID `1cFuldT_XF254BYXWnVdw3bD8rdAi5CF6CgY_3CtCvUY`)
ชีท: `Menus`, `Orders`, `Settings`, `Customers`, `StatusMaster`

## Logging
ทุก lifecycle + API call log ผ่าน `src/utils/logger.js` — ดูใน Browser DevTools Console
