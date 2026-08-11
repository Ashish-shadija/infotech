import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getChallan, confirmChallan, cancelChallan, type SalesChallan } from '../../lib/challanApi';
import { useAuth } from '../../lib/AuthContext';
import './ChallanDetailPage.css';

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
};

export default function ChallanDetailPage() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [challan,    setChallan]    = useState<SalesChallan | null>(null);
  const [loading,    setLoading]    = useState(true);
  const [actionErr,  setActionErr]  = useState('');
  const [processing, setProcessing] = useState(false);

  const isSalesOrAdmin = user?.role === 'ADMIN' || user?.role === 'SALES';

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setActionErr('');
    try {
      const data = await getChallan(id);
      setChallan(data);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setActionErr(e?.message || 'Failed to load sales challan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleConfirm = async () => {
    if (!id || processing) return;
    setProcessing(true);
    setActionErr('');
    try {
      const updated = await confirmChallan(id);
      setChallan(updated);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setActionErr(e?.message || 'Failed to confirm challan');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (!id || processing) return;
    if (!window.confirm('Are you sure you want to cancel this sales challan?')) return;
    setProcessing(true);
    setActionErr('');
    try {
      const updated = await cancelChallan(id);
      setChallan(updated);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setActionErr(e?.message || 'Failed to cancel challan');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="detail-loading">
        <div className="big-spinner" />
        <span>Loading sales challan…</span>
      </div>
    );
  }

  if (!challan) {
    return (
      <div className="detail-not-found">
        <div style={{ fontSize: 48 }}>⚠️</div>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>Challan Not Found</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>{actionErr || 'The requested sales challan could not be found.'}</p>
        <button className="btn btn-primary" onClick={() => navigate('/challans')}>
          ← Back to Sales Challans
        </button>
      </div>
    );
  }

  const items = challan.items || [];

  return (
    <div className="challan-detail-page">
      <button className="back-nav" onClick={() => navigate('/challans')}>
        ← Back to Sales Challans
      </button>

      {/* Insufficient Stock or Action Error Alert */}
      {actionErr && (
        <div className="insufficient-stock-alert" id="challan-action-error">
          <div className="insufficient-stock-title">
            ⚠️ Action Failed (Stock Check / Status Guard)
          </div>
          <div>{actionErr}</div>
        </div>
      )}

      {/* Header Card */}
      <div className="challan-header-card">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="challan-title-num">{challan.challanNumber}</span>
            <span className={`badge badge-${challan.status.toLowerCase()}`}>
              {STATUS_LABELS[challan.status]}
            </span>
          </div>
          <div className="detail-business" style={{ marginTop: 6 }}>
            Customer: <strong>{challan.customer.name}</strong> {challan.customer.businessName ? `(${challan.customer.businessName})` : ''} · 📞 {challan.customer.mobile}
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
            Created by <strong>{challan.createdBy.name}</strong> on {new Date(challan.createdAt).toLocaleString('en-IN')}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {challan.status === 'DRAFT' && isSalesOrAdmin && (
            <button
              id="confirm-btn"
              className="btn btn-primary"
              disabled={processing}
              onClick={handleConfirm}
            >
              {processing ? 'Confirming…' : '⚡ Confirm & Deduct Stock'}
            </button>
          )}

          {challan.status !== 'CANCELLED' && isSalesOrAdmin && (
            <button
              id="cancel-btn"
              className="btn btn-secondary"
              disabled={processing}
              onClick={handleCancel}
              style={{ color: 'var(--color-danger)', borderColor: '#fca5a5' }}
            >
              🚫 Cancel Challan
            </button>
          )}
        </div>
      </div>

      {/* Items Section (Snapshot Proof) */}
      <div className="info-card">
        <div className="info-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>📦 Line Items</span>
          <span className="snapshot-badge">📸 Frozen Price/Name Snapshot</span>
        </div>
        <div className="table-scroll">
          <table className="customers-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Snapshot Product Name</th>
                <th>Snapshot SKU</th>
                <th>Snapshot Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{item.productNameSnapshot}</td>
                  <td style={{ fontFamily: 'monospace' }}>{item.productSkuSnapshot}</td>
                  <td>₹{Number(item.unitPriceSnapshot).toLocaleString('en-IN')}</td>
                  <td style={{ fontWeight: 600 }}>{item.quantity} pcs</td>
                  <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                    ₹{Number(item.subtotal).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Footer */}
        <div className="totals-summary">
          <div>Total Items: {items.length}</div>
          <div>Total Qty: {challan.totalQuantity} pcs</div>
          <div style={{ color: 'var(--color-primary)' }}>
            Total Amount: ₹{Number(challan.totalAmount).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Notes */}
      {challan.notes && (
        <div className="info-card">
          <div className="info-card-header">📝 Internal Notes</div>
          <div className="info-card-body">
            <p style={{ fontSize: 13, color: 'var(--color-text-primary)' }}>{challan.notes}</p>
          </div>
        </div>
      )}
    </div>
  );
}
