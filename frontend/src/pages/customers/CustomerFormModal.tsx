import { useState, useEffect, type FormEvent } from 'react';
import {
  type Customer,
  type CustomerStatus,
  type CustomerType,
  type CreateCustomerPayload,
  createCustomer,
  updateCustomer,
} from '../../lib/customerApi';
import './CustomerFormModal.css';

interface Props {
  customer: Customer | null;   // null = create mode, Customer = edit mode
  onClose: (refreshed?: boolean) => void;
}

const EMPTY_FORM: CreateCustomerPayload = {
  name: '', businessName: '', mobile: '', email: '', gstNumber: '',
  customerType: 'RETAILER', status: 'ACTIVE', creditLimit: 0,
  address: '', city: '', state: '', pincode: '', notes: '',
};

type FieldErrors = Partial<Record<keyof CreateCustomerPayload | 'root', string>>;

export default function CustomerFormModal({ customer, onClose }: Props) {
  const isEdit = Boolean(customer);
  const [form, setForm] = useState<CreateCustomerPayload>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (customer) {
      setForm({
        name:         customer.name,
        businessName: customer.businessName || '',
        mobile:       customer.mobile,
        email:        customer.email || '',
        gstNumber:    customer.gstNumber || '',
        customerType: customer.customerType,
        status:       customer.status,
        creditLimit:  Number(customer.creditLimit) || 0,
        address:      customer.address || '',
        city:         customer.city || '',
        state:        customer.state || '',
        pincode:      customer.pincode || '',
        notes:        customer.notes || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [customer]);

  const set = (field: keyof CreateCustomerPayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm(prev => ({ ...prev, [field]: e.target.value }));
      setErrors(prev => ({ ...prev, [field]: undefined }));
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    // Build clean payload (omit empty strings for optional fields)
    const payload: CreateCustomerPayload = {
      ...form,
      creditLimit: Number(form.creditLimit) || 0,
    };

    try {
      if (isEdit && customer) {
        await updateCustomer(customer.id, payload);
      } else {
        await createCustomer(payload);
      }
      onClose(true);
    } catch (err: unknown) {
      const e = err as { message?: string; fields?: Record<string, string> };
      if (e?.fields) {
        setErrors(e.fields as FieldErrors);
      } else {
        setErrors({ root: e?.message || 'Something went wrong. Please try again.' });
      }
    } finally {
      setSaving(false);
    }
  };

  const field = (
    id: keyof CreateCustomerPayload,
    label: string,
    type: string = 'text',
    placeholder?: string,
    required = false,
  ) => (
    <div className="form-group">
      <label className="form-label" htmlFor={`cf-${id}`}>
        {label}{required && <span style={{ color: 'var(--color-danger)', marginLeft: 2 }}>*</span>}
      </label>
      <input
        id={`cf-${id}`}
        type={type}
        className={`form-input${errors[id] ? ' form-input-error' : ''}`}
        placeholder={placeholder}
        value={form[id] as string}
        onChange={set(id)}
      />
      {errors[id] && <div className="form-error-msg">⚠ {errors[id]}</div>}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            {isEdit ? '✏️ Edit Customer' : '+ Add New Customer'}
          </div>
          <button className="modal-close" onClick={() => onClose()} aria-label="Close">×</button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errors.root && (
              <div className="alert alert-error" style={{ marginBottom: 16 }}>
                ⚠️ {errors.root}
              </div>
            )}

            <div className="form-grid">
              {/* Basic Info */}
              <div className="form-section-label">Basic Information</div>

              {field('name', 'Full Name', 'text', 'e.g. Rajesh Kumar', true)}
              {field('businessName', 'Business Name', 'text', 'e.g. Sharma Traders')}
              {field('mobile', 'Mobile', 'tel', '10-digit mobile number', true)}
              {field('email', 'Email', 'email', 'email@example.com')}
              {field('gstNumber', 'GST Number', 'text', '22AAAAA0000A1Z5')}
              <div className="form-group">
                <label className="form-label" htmlFor="cf-customerType">Customer Type <span style={{ color: 'var(--color-danger)', marginLeft: 2 }}>*</span></label>
                <select id="cf-customerType" className={`form-input filter-select${errors.customerType ? ' form-input-error' : ''}`}
                  value={form.customerType} onChange={set('customerType')}>
                  {(['RETAILER','WHOLESALER','DISTRIBUTOR','MANUFACTURER','OTHER'] as CustomerType[]).map(t => (
                    <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
                  ))}
                </select>
                {errors.customerType && <div className="form-error-msg">⚠ {errors.customerType}</div>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cf-status">Status</label>
                <select id="cf-status" className="form-input filter-select" value={form.status} onChange={set('status')}>
                  {(['ACTIVE','INACTIVE','PROSPECT','BLOCKED'] as CustomerStatus[]).map(s => (
                    <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cf-creditLimit">Credit Limit (₹)</label>
                <input
                  id="cf-creditLimit"
                  type="number"
                  className={`form-input${errors.creditLimit ? ' form-input-error' : ''}`}
                  placeholder="0"
                  min={0}
                  value={form.creditLimit}
                  onChange={(e) => { setForm(prev => ({ ...prev, creditLimit: Number(e.target.value) })); }}
                />
                {errors.creditLimit && <div className="form-error-msg">⚠ {errors.creditLimit}</div>}
              </div>

              {/* Address Section */}
              <div className="form-section-label">Address</div>
              <div className="form-group span-2">
                <label className="form-label" htmlFor="cf-address">Street Address</label>
                <input
                  id="cf-address"
                  type="text"
                  className="form-input"
                  placeholder="Plot / Street / Area"
                  value={form.address || ''}
                  onChange={set('address')}
                />
              </div>
              {field('city', 'City', 'text', 'e.g. Mumbai')}
              {field('state', 'State', 'text', 'e.g. Maharashtra')}
              {field('pincode', 'Pincode', 'text', '6-digit pincode')}

              {/* Notes */}
              <div className="form-section-label">Notes</div>
              <div className="form-group span-2">
                <label className="form-label" htmlFor="cf-notes">Internal Notes</label>
                <textarea
                  id="cf-notes"
                  className="form-input"
                  rows={3}
                  placeholder="Any internal notes about this customer…"
                  value={form.notes || ''}
                  onChange={set('notes')}
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => onClose()} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" id="save-customer-btn" disabled={saving}>
              {saving ? <><span className="spinner-dark" /> Saving…</> : isEdit ? 'Save Changes' : 'Create Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
