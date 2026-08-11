import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  listCustomers,
  type Customer,
  type CustomerStatus,
  type CustomerType,
} from '../../lib/customerApi';
import CustomerFormModal from './CustomerFormModal';
import { useAuth } from '../../lib/AuthContext';
import './CustomersPage.css';

const PAGE_SIZE = 15;

const STATUS_LABELS: Record<CustomerStatus, string> = {
  ACTIVE: 'Active', INACTIVE: 'Inactive', PROSPECT: 'Prospect', BLOCKED: 'Blocked',
};
const TYPE_LABELS: Record<CustomerType, string> = {
  RETAILER: 'Retailer', WHOLESALER: 'Wholesaler', DISTRIBUTOR: 'Distributor',
  MANUFACTURER: 'Manufacturer', OTHER: 'Other',
};

function statusBadgeClass(s: CustomerStatus) {
  return `badge badge-${s.toLowerCase()}`;
}
function typeBadgeClass(t: CustomerType) {
  return `badge badge-${t.toLowerCase()}`;
}

export default function CustomersPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canEdit = user?.role === 'ADMIN' || user?.role === 'SALES';

  const [customers,   setCustomers]   = useState<Customer[]>([]);
  const [total,       setTotal]       = useState(0);
  const [page,        setPage]        = useState(1);
  const [search,      setSearch]      = useState('');
  const [filterStatus,setFilterStatus]= useState<CustomerStatus | ''>('');
  const [filterType,  setFilterType]  = useState<CustomerType | ''>('');
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [showModal,   setShowModal]   = useState(false);
  const [editCustomer,setEditCustomer]= useState<Customer | null>(null);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const fetchCustomers = useCallback(async (
    currentPage: number,
    currentSearch: string,
    currentStatus: string,
    currentType: string,
  ) => {
    setLoading(true);
    setError('');
    try {
      const result = await listCustomers({
        page: currentPage,
        pageSize: PAGE_SIZE,
        ...(currentSearch && { search: currentSearch }),
        ...(currentStatus && { status: currentStatus as CustomerStatus }),
        ...(currentType   && { customerType: currentType as CustomerType }),
      });
      setCustomers(result.data);
      setTotal(result.meta.total);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e?.message || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + whenever filters change
  useEffect(() => {
    fetchCustomers(page, search, filterStatus, filterType);
  }, [page, filterStatus, filterType, fetchCustomers]); // search handled via debounce below

  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setPage(1);
      fetchCustomers(1, val, filterStatus, filterType);
    }, 400);
  };

  const handleFilterChange = (newStatus: string, newType: string) => {
    setPage(1);
    fetchCustomers(1, search, newStatus, newType);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleRowClick = (id: string) => navigate(`/customers/${id}`);
  const handleEdit = (e: React.MouseEvent, c: Customer) => {
    e.stopPropagation();
    setEditCustomer(c);
    setShowModal(true);
  };
  const handleModalClose = (refreshed?: boolean) => {
    setShowModal(false);
    setEditCustomer(null);
    if (refreshed) fetchCustomers(page, search, filterStatus, filterType);
  };

  return (
    <div className="customers-page">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="page-header">
        <div>
          <div className="page-title">👥 Customers</div>
          <div className="page-subtitle">
            {loading ? 'Loading…' : `${total} customer${total !== 1 ? 's' : ''} total`}
          </div>
        </div>
        {canEdit && <button
          id="add-customer-btn"
          className="btn btn-primary"
          onClick={() => { setEditCustomer(null); setShowModal(true); }}
        >
          + Add Customer
        </button>}
      </div>

      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            id="customer-search"
            className="search-input"
            placeholder="Search name, mobile, business…"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <select
          id="status-filter"
          className="filter-select"
          value={filterStatus}
          onChange={(e) => {
            const v = e.target.value as CustomerStatus | '';
            setFilterStatus(v);
            handleFilterChange(v, filterType);
          }}
        >
          <option value="">All Statuses</option>
          {(Object.keys(STATUS_LABELS) as CustomerStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>

        <select
          id="type-filter"
          className="filter-select"
          value={filterType}
          onChange={(e) => {
            const v = e.target.value as CustomerType | '';
            setFilterType(v);
            handleFilterChange(filterStatus, v);
          }}
        >
          <option value="">All Types</option>
          {(Object.keys(TYPE_LABELS) as CustomerType[]).map((t) => (
            <option key={t} value={t}>{TYPE_LABELS[t]}</option>
          ))}
        </select>
      </div>

      {/* ── Error ───────────────────────────────────────────────────── */}
      {error && (
        <div className="error-banner">
          ⚠️ {error}
          <button
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}
            onClick={() => fetchCustomers(page, search, filterStatus, filterType)}
          >↻ Retry</button>
        </div>
      )}

      {/* ── Table ───────────────────────────────────────────────────── */}
      <div className="customers-card">
        <div className="table-scroll">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Type</th>
                <th>Status</th>
                <th>City</th>
                <th>Follow-up</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j}><div className="skeleton-line" style={{ width: `${60 + (j * 13) % 30}%` }} /></td>
                      ))}
                    </tr>
                  ))
                : customers.length === 0
                ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="empty-state">
                          <div className="empty-state-icon">👥</div>
                          <div className="empty-state-title">No customers found</div>
                          <div className="empty-state-desc">
                            {search || filterStatus || filterType
                              ? 'Try adjusting your search or filters.'
                              : 'Get started by adding your first customer.'}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                : customers.map((c) => (
                    <tr key={c.id} onClick={() => handleRowClick(c.id)}>
                      <td>
                        <div className="customer-name-cell">
                          <span className="customer-name-primary">{c.name}</span>
                          {c.businessName && (
                            <span className="customer-name-secondary">{c.businessName}</span>
                          )}
                        </div>
                      </td>
                      <td>{c.mobile}</td>
                      <td><span className={typeBadgeClass(c.customerType)}>{TYPE_LABELS[c.customerType]}</span></td>
                      <td><span className={statusBadgeClass(c.status)}>{STATUS_LABELS[c.status]}</span></td>
                      <td>{c.city || <span style={{ color: 'var(--color-text-muted)' }}>—</span>}</td>
                      <td>
                        {c.followUpDate
                          ? new Date(c.followUpDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                          : <span style={{ color: 'var(--color-text-muted)' }}>—</span>}
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button
                            className="action-btn"
                            title="Edit customer"
                            onClick={(e) => handleEdit(e, c)}
                          >✏️</button>
                          <button
                            className="action-btn"
                            title="View details"
                            onClick={(e) => { e.stopPropagation(); handleRowClick(c.id); }}
                          >👁️</button>
                        </div>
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

      {/* ── Modal ───────────────────────────────────────────────────── */}
      {showModal && (
        <CustomerFormModal
          customer={editCustomer}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
