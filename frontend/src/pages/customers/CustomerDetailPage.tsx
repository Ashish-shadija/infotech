import { useState, useEffect, type FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCustomer, addFollowUp, type Customer, type FollowUp } from '../../lib/customerApi';
import CustomerFormModal from './CustomerFormModal';
import './CustomerDetailPage.css';

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Active', INACTIVE: 'Inactive', PROSPECT: 'Prospect', BLOCKED: 'Blocked',
};
const TYPE_LABELS: Record<string, string> = {
  RETAILER: 'Retailer', WHOLESALER: 'Wholesaler', DISTRIBUTOR: 'Distributor',
  MANUFACTURER: 'Manufacturer', OTHER: 'Other',
};

function formatDate(iso?: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return formatDate(iso) || '';
}

function avatarInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

export default function CustomerDetailPage() {
  const { id }  = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [customer,     setCustomer]     = useState<Customer | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [showEdit,     setShowEdit]     = useState(false);

  // Follow-up form state
  const [followupNote, setFollowupNote] = useState('');
  const [followupDate, setFollowupDate] = useState('');
  const [addingNote,   setAddingNote]   = useState(false);
  const [noteError,    setNoteError]    = useState('');

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await getCustomer(id);
      setCustomer(data);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e?.message || 'Failed to load customer');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleAddFollowUp = async (e: FormEvent) => {
    e.preventDefault();
    if (!followupNote.trim()) {
      setNoteError('Please enter a note.');
      return;
    }
    setAddingNote(true);
    setNoteError('');
    try {
      const newFollowUp = await addFollowUp(
        id!,
        followupNote.trim(),
        followupDate || null,
      );
      // Prepend to list without refetch
      setCustomer((prev) =>
        prev
          ? { ...prev, followUps: [newFollowUp as FollowUp, ...(prev.followUps || [])] }
          : prev,
      );
      setFollowupNote('');
      setFollowupDate('');
    } catch (err: unknown) {
      const e = err as { message?: string };
      setNoteError(e?.message || 'Failed to add follow-up');
    } finally {
      setAddingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="detail-loading">
        <div className="big-spinner" />
        <span>Loading customer…</span>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="detail-not-found">
        <div style={{ fontSize: 48 }}>{error ? '⚠️' : '🔍'}</div>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>{error ? 'Error' : 'Not Found'}</h2>
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: 300 }}>
          {error || 'This customer could not be found.'}
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/customers')}>
          ← Back to Customers
        </button>
      </div>
    );
  }

  const followUps = customer.followUps || [];

  return (
    <div className="detail-page">
      {/* ── Back nav ────────────────────────────────────────────────── */}
      <button className="back-nav" onClick={() => navigate('/customers')}>
        ← Back to Customers
      </button>

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="detail-header">
        <div className="detail-header-left">
          <div className="customer-avatar">{avatarInitials(customer.name)}</div>
          <div>
            <div className="detail-name">{customer.name}</div>
            {customer.businessName && (
              <div className="detail-business">{customer.businessName}</div>
            )}
            <div style={{ marginTop: 6, display: 'flex', gap: 8 }}>
              <span className={`badge badge-${customer.status.toLowerCase()}`}>
                {STATUS_LABELS[customer.status]}
              </span>
              <span className={`badge badge-${customer.customerType.toLowerCase()}`}>
                {TYPE_LABELS[customer.customerType]}
              </span>
            </div>
          </div>
        </div>
        <div className="detail-header-right">
          <button
            id="edit-customer-btn"
            className="btn btn-primary"
            onClick={() => setShowEdit(true)}
          >
            ✏️ Edit
          </button>
        </div>
      </div>

      {/* ── Two-column grid ─────────────────────────────────────────── */}
      <div className="detail-grid">
        {/* ── Left: Customer Info ──────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Contact */}
          <div className="info-card">
            <div className="info-card-header">📞 Contact Information</div>
            <div className="info-card-body">
              {[
                { label: 'Mobile',     value: customer.mobile },
                { label: 'Email',      value: customer.email },
                { label: 'GST Number', value: customer.gstNumber },
                { label: 'Credit Limit', value: customer.creditLimit != null ? `₹${Number(customer.creditLimit).toLocaleString('en-IN')}` : null },
              ].map(({ label, value }) => (
                <div className="info-row" key={label}>
                  <span className="info-label">{label}</span>
                  <span className={`info-value${!value ? ' info-value-muted' : ''}`}>
                    {value || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Address */}
          <div className="info-card">
            <div className="info-card-header">📍 Address</div>
            <div className="info-card-body">
              {[
                { label: 'Street',   value: customer.address },
                { label: 'City',     value: customer.city    },
                { label: 'State',    value: customer.state   },
                { label: 'Pincode',  value: customer.pincode },
              ].map(({ label, value }) => (
                <div className="info-row" key={label}>
                  <span className="info-label">{label}</span>
                  <span className={`info-value${!value ? ' info-value-muted' : ''}`}>
                    {value || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          {customer.notes && (
            <div className="info-card">
              <div className="info-card-header">📝 Notes</div>
              <div className="info-card-body">
                <p style={{ fontSize: 13, color: 'var(--color-text-primary)', lineHeight: 1.6 }}>
                  {customer.notes}
                </p>
              </div>
            </div>
          )}

          {/* CRM */}
          <div className="info-card">
            <div className="info-card-header">📅 CRM Details</div>
            <div className="info-card-body">
              {[
                { label: 'Follow-up Date', value: formatDate(customer.followUpDate) },
                { label: 'Assigned To',    value: customer.assignedTo?.name },
                { label: 'Created',        value: formatDate(customer.createdAt) },
                { label: 'Last Updated',   value: formatDate(customer.updatedAt) },
              ].map(({ label, value }) => (
                <div className="info-row" key={label}>
                  <span className="info-label">{label}</span>
                  <span className={`info-value${!value ? ' info-value-muted' : ''}`}>
                    {value || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: Follow-up Timeline ──────────────────────────────── */}
        <div className="info-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="info-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>🗒️ Follow-up History</span>
            <span style={{ fontWeight: 400, fontSize: 12 }}>{followUps.length} note{followUps.length !== 1 ? 's' : ''}</span>
          </div>

          {/* Timeline */}
          <div className="followup-list">
            {followUps.length === 0 ? (
              <div style={{ padding: '24px 22px', color: 'var(--color-text-muted)', fontSize: 13, textAlign: 'center' }}>
                No follow-up notes yet. Add the first one below.
              </div>
            ) : (
              followUps.map((fu, idx) => (
                <div className="followup-item" key={fu.id}>
                  <div className="followup-timeline">
                    <div className="followup-dot" />
                    {idx < followUps.length - 1 && <div className="followup-line" />}
                  </div>
                  <div className="followup-content">
                    <div className="followup-meta">
                      <span className="followup-user">{fu.user.name}</span>
                      <span className="followup-time">{timeAgo(fu.createdAt)}</span>
                    </div>
                    <div className="followup-note">{fu.note}</div>
                    {fu.followUpDate && (
                      <div className="followup-date-tag">
                        📅 Follow-up: {formatDate(fu.followUpDate)}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Follow-up Form */}
          <form className="add-followup-form" onSubmit={handleAddFollowUp}>
            <div className="add-followup-header">Add Follow-up Note</div>
            {noteError && (
              <div className="alert alert-error" style={{ fontSize: 12, padding: '8px 12px' }}>
                {noteError}
              </div>
            )}
            <textarea
              id="followup-note-input"
              className="form-input add-followup-textarea"
              placeholder="Enter your follow-up note…"
              value={followupNote}
              onChange={(e) => { setFollowupNote(e.target.value); setNoteError(''); }}
            />
            <div className="add-followup-row">
              <div className="form-group add-followup-date">
                <label className="form-label" htmlFor="followup-date" style={{ fontSize: 11 }}>
                  Next Follow-up Date (optional)
                </label>
                <input
                  id="followup-date"
                  type="date"
                  className="form-input"
                  style={{ fontSize: 13 }}
                  value={followupDate}
                  onChange={(e) => setFollowupDate(e.target.value)}
                />
              </div>
              <button
                type="submit"
                id="add-followup-btn"
                className="btn btn-primary"
                disabled={addingNote}
                style={{ alignSelf: 'flex-end', whiteSpace: 'nowrap' }}
              >
                {addingNote ? '…' : '+ Add Note'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Edit Modal */}
      {showEdit && (
        <CustomerFormModal
          customer={customer}
          onClose={(refreshed) => {
            setShowEdit(false);
            if (refreshed) load();
          }}
        />
      )}
    </div>
  );
}
