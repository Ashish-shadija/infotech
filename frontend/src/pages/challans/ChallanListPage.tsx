import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { listChallans, type SalesChallan, type ChallanStatus } from '../../lib/challanApi';
import { useAuth } from '../../lib/AuthContext';
import './ChallanListPage.css';

const PAGE_SIZE = 15;

const STATUS_LABELS: Record<ChallanStatus, string> = {
  DRAFT: 'Draft',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
};

function statusBadgeClass(s: ChallanStatus) {
  return `badge badge-${s.toLowerCase()}`;
}

export default function ChallanListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canCreate = user?.role === 'ADMIN' || user?.role === 'SALES';

  const [challans,     setChallans]     = useState<SalesChallan[]>([]);
  const [total,        setTotal]        = useState(0);
  const [page,         setPage]         = useState(1);
  const [search,       setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState<ChallanStatus | ''>('');
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const fetchChallans = useCallback(async (
    currentPage: number,
    currentSearch: string,
    currentStatus: string,
  ) => {
    setLoading(true);
    setError('');
    try {
      const result = await listChallans({
        page: currentPage,
        pageSize: PAGE_SIZE,
        ...(currentSearch && { search: currentSearch }),
        ...(currentStatus && { status: currentStatus as ChallanStatus }),
      });
      setChallans(result.data);
      setTotal(result.meta.total);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e?.message || 'Failed to load sales challans');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChallans(page, search, filterStatus);
  }, [page, filterStatus, fetchChallans]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setPage(1);
      fetchChallans(1, val, filterStatus);
    }, 400);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="challans-page">
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="page-header">
        <div>
          <div className="page-title">📋 Sales Challans</div>
          <div className="page-subtitle">
            {loading ? 'Loading…' : `${total} challan${total !== 1 ? 's' : ''} total`}
          </div>
        </div>
        {canCreate && <button
          id="new-challan-btn"
          className="btn btn-primary"
          onClick={() => navigate('/challans/new')}
        >
          + Create New Challan
        </button>}
      </div>

      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            id="challan-search"
            className="search-input"
            placeholder="Search by challan # or customer…"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <select
          id="status-filter"
          className="filter-select"
          value={filterStatus}
          onChange={(e) => {
            const v = e.target.value as ChallanStatus | '';
            setFilterStatus(v);
            setPage(1);
            fetchChallans(1, search, v);
          }}
        >
          <option value="">All Statuses</option>
          {(Object.keys(STATUS_LABELS) as ChallanStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {/* ── Error ───────────────────────────────────────────────────── */}
      {error && (
        <div className="error-banner">
          ⚠️ {error}
          <button
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}
            onClick={() => fetchChallans(page, search, filterStatus)}
          >↻ Retry</button>
        </div>
      )}

      {/* ── Table Card ──────────────────────────────────────────────── */}
      <div className="customers-card">
        <div className="table-scroll">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Challan #</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total Qty</th>
                <th>Total Amount</th>
                <th>Created Date</th>
                <th>Created By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      {Array.from({ length: 8 }).map((_, j) => (
                        <td key={j}><div className="skeleton-line" style={{ width: `${50 + (j * 11) % 40}%` }} /></td>
                      ))}
                    </tr>
                  ))
                : challans.length === 0
                ? (
                    <tr>
                      <td colSpan={8}>
                        <div className="empty-state">
                          <div className="empty-state-icon">📋</div>
                          <div className="empty-state-title">No sales challans found</div>
                          <div className="empty-state-desc">
                            {search || filterStatus
                              ? 'Try adjusting your search or status filter.'
                              : 'Create your first sales challan to start tracking stock movement.'}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                : challans.map((c) => (
                    <tr key={c.id} onClick={() => navigate(`/challans/${c.id}`)}>
                      <td className="challan-number-cell">{c.challanNumber}</td>
                      <td>
                        <div className="customer-name-cell">
                          <span className="customer-name-primary">{c.customer.name}</span>
                          {c.customer.businessName && (
                            <span className="customer-name-secondary">{c.customer.businessName}</span>
                          )}
                        </div>
                      </td>
                      <td><span className={statusBadgeClass(c.status)}>{STATUS_LABELS[c.status]}</span></td>
                      <td style={{ fontWeight: 600 }}>{c.totalQuantity} pcs</td>
                      <td style={{ fontWeight: 600 }}>₹{Number(c.totalAmount).toLocaleString('en-IN')}</td>
                      <td>{new Date(c.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td>{c.createdBy.name}</td>
                      <td>
                        <button
                          className="action-btn"
                          title="View Details"
                          onClick={(e) => { e.stopPropagation(); navigate(`/challans/${c.id}`); }}
                        >👁️</button>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && total > 0 && (
          <div className="pagination">
            <div className="pagination-info">
              Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
            </div>
            <div className="pagination-controls">
              <button className="page-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const pg = i + Math.max(1, Math.min(page - 3, totalPages - 6));
                return pg <= totalPages ? (
                  <button
                    key={pg}
                    className={`page-btn ${pg === page ? 'active' : ''}`}
                    onClick={() => setPage(pg)}
                  >{pg}</button>
                ) : null;
              })}
              <button className="page-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
