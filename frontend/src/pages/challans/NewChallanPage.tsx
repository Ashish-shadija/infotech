import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { listCustomers, type Customer } from '../../lib/customerApi';
import { listProducts, type Product } from '../../lib/productApi';
import { createChallan, confirmChallan, type ChallanItemInput } from '../../lib/challanApi';
import './NewChallanPage.css';

interface LineItem extends ChallanItemInput {
  id: string; // temporary line id
}

export default function NewChallanPage() {
  const navigate = useNavigate();

  const [customers,  setCustomers]  = useState<Customer[]>([]);
  const [products,   setProducts]   = useState<Product[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState('');

  // Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [notes,              setNotes]              = useState('');
  const [items,              setItems]              = useState<LineItem[]>([
    { id: '1', productId: '', quantity: 1 },
  ]);

  useEffect(() => {
    async function loadData() {
      try {
        const [cRes, pRes] = await Promise.all([
          listCustomers({ pageSize: 100 }),
          listProducts({ pageSize: 100 }),
        ]);
        setCustomers(cRes.data);
        setProducts(pRes.data);
        if (cRes.data.length > 0) setSelectedCustomerId(cRes.data[0].id);
        if (pRes.data.length > 0) {
          setItems([{ id: '1', productId: pRes.data[0].id, quantity: 1 }]);
        }
      } catch (err: unknown) {
        const e = err as { message?: string };
        setError(e?.message || 'Failed to load initial form data');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAddItem = () => {
    const firstProd = products[0]?.id || '';
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), productId: firstProd, quantity: 1 },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleItemChange = (id: string, field: keyof ChallanItemInput, val: string | number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: val } : item)),
    );
  };

  // Calculations
  const productMap = new Map(products.map((p) => [p.id, p]));
  let totalQuantity = 0;
  let totalAmount = 0;

  for (const item of items) {
    const qty = Number(item.quantity) || 0;
    const prod = productMap.get(item.productId);
    const price = prod ? Number(prod.unitPrice) : 0;

    totalQuantity += qty;
    totalAmount += qty * price;
  }

  const handleSave = async (e: FormEvent, autoConfirm: boolean) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      setError('Please select a customer.');
      return;
    }

    const validItems = items.filter((i) => i.productId && i.quantity > 0);
    if (validItems.length === 0) {
      setError('Please add at least one valid product item.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const created = await createChallan({
        customerId: selectedCustomerId,
        notes,
        items: validItems.map((i) => ({ productId: i.productId, quantity: Number(i.quantity) })),
      });

      if (autoConfirm) {
        await confirmChallan(created.id);
      }

      navigate(`/challans/${created.id}`);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e?.message || 'Failed to save sales challan');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="detail-loading">
        <div className="big-spinner" />
        <span>Loading product stock & customers…</span>
      </div>
    );
  }

  return (
    <div className="new-challan-container">
      {/* Back button */}
      <button className="back-nav" onClick={() => navigate('/challans')}>
        ← Back to Sales Challans
      </button>

      <div className="page-header">
        <div>
          <div className="page-title">📋 Create New Sales Challan</div>
          <div className="page-subtitle">Auto-generated sequence &amp; live stock self-check</div>
        </div>
      </div>

      {error && (
        <div className="error-banner" id="challan-form-error">
          ⚠️ {error}
        </div>
      )}

      <form className="form-card" onSubmit={(e) => handleSave(e, false)}>
        {/* Customer Selection */}
        <div className="form-group" style={{ marginBottom: 20 }}>
          <label className="form-label" htmlFor="customer-select">
            Customer <span style={{ color: 'var(--color-danger)' }}>*</span>
          </label>
          <select
            id="customer-select"
            className="form-input filter-select"
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            required
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.businessName ? `(${c.businessName})` : ''} — {c.mobile}
              </option>
            ))}
          </select>
        </div>

        {/* Product Items Table */}
        <div className="form-group">
          <label className="form-label">
            Challan Items <span style={{ color: 'var(--color-danger)' }}>*</span>
          </label>
          <div className="items-table-wrapper">
            <table className="items-table">
              <thead>
                <tr>
                  <th style={{ width: '45%' }}>Product &amp; Available Stock</th>
                  <th style={{ width: '15%' }}>Unit Price</th>
                  <th style={{ width: '20%' }}>Quantity</th>
                  <th style={{ width: '15%' }}>Subtotal</th>
                  <th style={{ width: '5%' }}></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const prod = productMap.get(item.productId);
                  const price = prod ? Number(prod.unitPrice) : 0;
                  const qty = Number(item.quantity) || 0;
                  const stock = prod ? prod.currentStock : 0;

                  const stockClass = stock <= 0 ? 'stock-out' : stock <= (prod?.minStock || 5) ? 'stock-low' : 'stock-in';

                  return (
                    <tr key={item.id}>
                      <td>
                        <select
                          id={`item-prod-${idx}`}
                          className="form-input"
                          value={item.productId}
                          onChange={(e) => handleItemChange(item.id, 'productId', e.target.value)}
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.sku}) — Stock: {p.currentStock} {p.unit}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        ₹{price.toLocaleString('en-IN')}
                      </td>
                      <td>
                        <input
                          id={`item-qty-${idx}`}
                          type="number"
                          min={1}
                          className="form-input"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(item.id, 'quantity', parseInt(e.target.value) || 1)}
                        />
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                        ₹{(price * qty).toLocaleString('en-IN')}
                        <span className={`stock-indicator ${stockClass}`}>
                          {stock} in stock
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="action-btn"
                          title="Remove item"
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={items.length <= 1}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Total summary bar */}
            <div className="totals-summary">
              <div>Total Items: {items.length}</div>
              <div>Total Qty: {totalQuantity} pcs</div>
              <div style={{ color: 'var(--color-primary)' }}>Total Amount: ₹{totalAmount.toLocaleString('en-IN')}</div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleAddItem}
            style={{ marginTop: 12 }}
          >
            + Add Another Product
          </button>
        </div>

        {/* Notes */}
        <div className="form-group" style={{ marginTop: 20 }}>
          <label className="form-label" htmlFor="notes-input">Internal Notes (Optional)</label>
          <textarea
            id="notes-input"
            className="form-input"
            rows={2}
            placeholder="Special delivery instructions or order references…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/challans')}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            id="save-draft-btn"
            className="btn btn-secondary"
            disabled={saving}
          >
            Save as Draft
          </button>
          <button
            type="button"
            id="confirm-challan-btn"
            className="btn btn-primary"
            disabled={saving}
            onClick={(e) => handleSave(e, true)}
          >
            {saving ? <><span className="spinner" /> Processing…</> : '⚡ Save & Confirm Immediately'}
          </button>
        </div>
      </form>
    </div>
  );
}
