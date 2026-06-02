import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { orderApi } from '../api/orderApi.js';
import Loading from '../components/Loading.jsx';
import Icon from '../components/Icon.jsx';
import { useToast } from '../components/Toast.jsx';
import { log } from '../utils/logger.js';

const BANK_INFO = {
  bank: 'ธนาคารกสิกรไทย',
  bankShort: 'KBank',
  bankColor: '#138f2d',
  accountNo: 'XXX-X-XXXXX-X',
  accountName: 'SUNRISE CAKE CAFE',
};
const MAX_SIZE_MB = 5;

export default function PaymentUpload() {
  const nav = useNavigate();
  const toast = useToast();
  const { orderId: paramOrderId } = useParams();
  const { state } = useLocation();
  const fileRef = useRef(null);

  const [orderId, setOrderId] = useState(paramOrderId || state?.orderId || '');
  const [order, setOrder] = useState(state?.payload ? { ...state.payload, orderId: state.orderId } : null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (order || !orderId) return;
    setLoading(true);
    orderApi.getOrder(orderId)
      .then((res) => res.success ? setOrder(res.order) : toast.error(res.message))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  const onPickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_SIZE_MB * 1024 * 1024) return toast.error(`ไฟล์ใหญ่เกิน ${MAX_SIZE_MB}MB`);
    if (!/^image\//.test(f.type)) return toast.error('กรุณาเลือกไฟล์รูปภาพ');
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const copyToClipboard = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`คัดลอก${label}แล้ว`);
    } catch (e) { log.warn('PaymentUpload:copy', e.message); }
  };

  const copyAccount = () => copyToClipboard(BANK_INFO.accountNo.replace(/-/g, ''), 'เลขบัญชี');
  const copyAmount  = () => copyToClipboard(String(order?.totalPrice || 0), 'ยอดเงิน');

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!orderId) return toast.error('กรุณากรอกเลขออเดอร์');
    if (!file) return toast.error('กรุณาเลือกไฟล์สลิป');
    setSubmitting(true);
    log.info('PaymentUpload:submit', 'start', { orderId });
    try {
      const res = await orderApi.uploadSlip(orderId, file, note);
      log.info('PaymentUpload:submit', 'success', res);
      toast.success('ส่งสลิปสำเร็จ');
      setOk(true);
      setTimeout(() => nav(`/status/${orderId}`), 900);
    } catch (e2) {
      log.error('PaymentUpload:submit', e2.message);
      toast.error('อัปโหลดไม่สำเร็จ: ' + e2.message);
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="page"><Loading /></div>;

  return (
    <div className="page">
      <div className="page-head">
        <div className="eyebrow">Payment</div>
        <h2 className="section-title">ชำระเงิน</h2>
      </div>

      {/* Big amount card — primary action */}
      <div className="pay-amount-card">
        <div className="pay-amount-label">ยอดที่ต้องโอน</div>
        <div className="pay-amount-row">
          <div className="pay-amount-value">
            <span className="paf-currency">฿</span>
            <span className="paf-num">{Number(order?.totalPrice || 0).toLocaleString()}</span>
          </div>
          <button type="button" className="copy-big" onClick={copyAmount}>
            <Icon name="copy" size={16} /> คัดลอกยอด
          </button>
        </div>
        <div className="pay-amount-order">
          <span>ออเดอร์</span>
          <b className="mono">{orderId || '-'}</b>
        </div>
      </div>

      {/* Bank details */}
      <div className="bank-card">
        <div className="bank-title">
          <span className="bank-logo" style={{ background: BANK_INFO.bankColor }}>{BANK_INFO.bankShort[0]}</span>
          <div>
            <div className="bank-name">{BANK_INFO.bank}</div>
            <div className="bank-name-sub">{BANK_INFO.accountName}</div>
          </div>
        </div>
        <button type="button" className="bank-account-big" onClick={copyAccount}>
          <div>
            <div className="bank-label-mini">เลขบัญชี · แตะเพื่อคัดลอก</div>
            <div className="bank-acct-num mono">{BANK_INFO.accountNo}</div>
          </div>
          <Icon name="copy" size={20} />
        </button>
      </div>

      {/* Steps guide */}
      <div className="pay-steps">
        <div className="ps-row"><span className="ps-num">1</span><span>คัดลอกเลขบัญชี + ยอด</span></div>
        <div className="ps-row"><span className="ps-num">2</span><span>เปิดแอปธนาคาร โอนตามยอด</span></div>
        <div className="ps-row"><span className="ps-num">3</span><span>บันทึกภาพสลิป แล้วอัปโหลดด้านล่าง</span></div>
      </div>

      <form className="form" onSubmit={onSubmit}>
        {!paramOrderId && (
          <div className="card-soft">
            <label><span className="field-label">เลขออเดอร์</span>
              <input value={orderId} onChange={(e) => setOrderId(e.target.value)}
                placeholder="CK-260601-0001" className="mono" />
            </label>
          </div>
        )}

        <div className="card-soft">
          <div className="field-label">อัปโหลดสลิป <small>(JPG/PNG ไม่เกิน {MAX_SIZE_MB}MB)</small></div>
          <input ref={fileRef} type="file" accept="image/*" onChange={onPickFile} hidden />
          {!preview ? (
            <button type="button" className="upload-btn" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" size={28} strokeWidth={1.4} />
              <div className="upload-text">แตะเพื่อเลือกไฟล์สลิป</div>
              <div className="upload-sub">หรือถ่ายรูปจากกล้อง</div>
            </button>
          ) : (
            <div className="slip-preview">
              <img src={preview} alt="slip" />
              <div className="slip-info">
                <div className="slip-name">{file?.name}</div>
                <div className="slip-size">{(file?.size / 1024).toFixed(1)} KB</div>
                <button type="button" className="link-btn" onClick={() => fileRef.current?.click()}>
                  เปลี่ยนรูป
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="card-soft">
          <label><span className="field-label">หมายเหตุ (ถ้ามี)</span>
            <textarea rows="2" value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น โอนเวลา 14:30" />
          </label>
        </div>

        <div style={{ height: 80 }} />
      </form>

      <div className="sticky-cta">
        <div className="sticky-cta-info">
          <div className="cta-label">ยอด</div>
          <div className="cta-price">฿{Number(order?.totalPrice || 0).toLocaleString()}</div>
        </div>
        <button className="btn btn-primary btn-lg" disabled={submitting || ok} onClick={onSubmit}>
          {submitting ? 'กำลังส่ง...' : ok ? 'สำเร็จ' : (<>ส่งสลิป <Icon name="arrowRight" size={16} /></>)}
        </button>
      </div>
    </div>
  );
}
