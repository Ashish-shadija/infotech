import { useState, useEffect, type FormEvent } from 'react';
import { listProducts, updateProductPrice, type Product } from '../../lib/productApi';
import { useAuth } from '../../lib/AuthContext';

export default function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  // Editing price modal state
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [newPrice,    setNewPrice]    = useState(0);
  const [newName,     setNewName]     = useState('');
  const [saving,      setSaving]      = useState(false);

  const canEdit = user?.role === 'ADMIN' || user?.role === 'WAREHOUSE';

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listProducts({ pageSize: 100 });
      setProducts(res.data);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, []);

  const handleEditClick = (p: Product) => {
    setEditProduct(p);
    setNewPrice(Number(p.unitPrice));
    setNewName(p.name);
  };

  const handleSavePrice = async (e: FormEvent) => {
    e.preventDefault();
    if (!editProduct) return;
    setSaving(true);
    try {
      await updateProductPrice(editProduct.id, newPrice, newName);
      setEditProduct(null);
      loadProducts();
    } catch (err: unknown) {
      const e = err as { message?: string };
      alert(e?.message || 'Failed to update product price');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="challans-page">
      <div className="page-header">
        <div>
          <div className="page-title">📦 Products &amp; Stock Inventory</div>
          <div className="page-subtitle">Live product catalog and stock balances</div>
        </div>
      </div>

      {error && <div className="error-banner">⚠️ {error}</div>}

      <div className="customers-card">
        <div className="table-scroll">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Live Unit Price</th>
                <th>Current Stock</th>
                <th>Min Stock Alert</th>
                <th>Unit</th>
                {canEdit && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j}><div className="skeleton-line" style={{ width: '60%' }} /></td>
                      ))}
                    </tr>
                  ))
                : products.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td style={{ fontFamily: 'monospace' }}>{p.sku}</td>
                      <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                        ₹{Number(p.unitPrice).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className={`stock-indicator ${p.currentStock <= 0 ? 'stock-out' : p.currentStock <= p.minStock ? 'stock-low' : 'stock-in'}`}>
                          {p.currentStock} {p.unit}
                        </span>
                      </td>
                      <td>{p.minStock} {p.unit}</td>
                      <td>{p.unit}</td>
                      {canEdit && (
                        <td>
                          <button
                            className="action-btn"
                            title="Edit Live Price & Name (Test Snapshot Proof)"
                            onClick={() => handleEditClick(p)}
                          >
                            ✏️ Edit Price
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Price Modal */}
      {editProduct && (
        <div className="modal-overlay" onClick={() => setEditProduct(null)}>
          <div className="modal" style={{ maxWidth: 450 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">✏️ Edit Live Product Price &amp; Name</div>
              <button className="modal-close" onClick={() => setEditProduct(null)}>×</button>
            </div>
            <form onSubmit={handleSavePrice}>
              <div className="modal-body">
                <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 16 }}>
                  Changing the live name or price here demonstrates that historical sales challans keep their original snapshot data!
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Product Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Live Unit Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    className="form-input"
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditProduct(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Update Live Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
