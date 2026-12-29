'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useDebounce } from '@/lib/hooks';
import { Alert, Empty } from '@/components/ui';

const DRAFT_KEY = 'inventory-order-draft-v1';
const EMPTY_DRAFT = { items: [], note: '' };

function loadDraft() {
  if (typeof window === 'undefined') return EMPTY_DRAFT;
  try {
    const d = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || 'null');
    return d && Array.isArray(d.items) ? { items: d.items.filter(i => i && i.product), note: d.note || '' } : EMPTY_DRAFT;
  } catch { return EMPTY_DRAFT; }
}

const label = (x) => `${x.productId} - ${x.name}`;

function fromSuggestion(s) {
  return { product: s.id, productId: s.productId, name: s.name, stock: s.quantity, quantity: s.suggestedQuantity };
}

function fromProduct(p) {
  return { product: p._id, productId: p.productId, name: p.name, stock: p.quantity, quantity: Math.max(Math.ceil(Math.max(p.lowStockThreshold * 2 - p.quantity, 1) / (p.sackSize || 1)), 1) };
}

export default function NewOrderPage() {
  const router = useRouter();
  const [items, setItems] = useState(loadDraft().items);
  const [note, setNote] = useState(loadDraft().note);
  const [suggestions, setSuggestions] = useState(null);
  const [filter, setFilter] = useState('');
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dq = useDebounce(q);

  useEffect(() => { window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ items, note })); }, [items, note]);

  useEffect(() => {
    api('/orders/suggestions?limit=30').then(d => setSuggestions(d.suggestions)).catch(e => setError(e.message));
  }, []);

  useEffect(() => {
    if (!dq.trim()) return setResults([]);
    api(`/products?q=${encodeURIComponent(dq.trim())}&limit=5`).then(d => setResults(d.items));
  }, [dq]);

  const inList = useMemo(() => new Set(items.map((i) => i.product)), [items]);
  const visible = (suggestions || []).filter((s) => !filter || (filter === 'Gem' ? s.category === 'gem' : s.category !== 'gem'));
  const eligible = visible.filter((s) => !inList.has(s.id) && s.onOrder === 0);
  const stacks = items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);

  const addItem = (entry) => setItems((prev) => (prev.some((i) => i.product === entry.product) ? prev : [...prev, entry]));
  const addAll = () => setItems((prev) => [...prev, ...eligible.map(fromSuggestion)]);
  const setQty = (product, quantity) => setItems((prev) => prev.map((i) => (i.product === product ? { ...i, quantity } : i)));
  const remove = (product) => setItems((prev) => prev.filter((i) => i.product !== product));
  const clear = () => { setItems([]); setNote(''); };

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { order } = await api('/orders', { method: 'POST', body: { note: note.trim() || undefined, items: items.map(i => ({ product: i.product, quantity: Number(i.quantity) })) } });
      window.localStorage.removeItem(DRAFT_KEY);
      router.push(`/orders/${order._id}`);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Create Order</h1>
          <p className="sub">Build a restock list from the low-stock suggestions, or search for any product.</p>
        </div>
        <Link href="/orders" className="btn btn-ghost">View orders</Link>
      </div>

      <Alert>{error}</Alert>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        <div>
          <section className="card">
            <h2>Add a product</h2>
            <input placeholder="Search by Product ID or Name" value={q} onChange={(e) => setQ(e.target.value)} />
            {q.trim() && (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {results.map(p => (
                  <li key={p._id} className="row-between" style={{ padding: '8px 0', borderTop: '1px solid var(--line)' }}>
                    {label(p)}
                    <button type="button" className="btn btn-small" disabled={inList.has(p._id)} onClick={() => addItem(fromProduct(p))}>{inList.has(p._id) ? 'Added' : 'Add'}</button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h2>Suggested to reorder</h2>
            <p className="sub" style={{ marginBottom: 16 }}>Lowest stock first, matching your dashboard alerts. Suggested quantity tops stock up to twice the low-stock level.</p>
            <div className="chips" style={{ marginBottom: 16 }}>
              {[['', 'All'], ['Gem', 'Gem'], ['Non-Gem', 'Non-Gem']].map(([v, t]) => (
                <button key={v} className={`chip${filter === v ? ' chip-active' : ''}`} onClick={() => setFilter(v)}>{t}</button>
              ))}
              <button className="btn btn-small" onClick={addAll} disabled={eligible.length === 0} style={{ marginLeft: 'auto' }}>Add all</button>
            </div>
            {suggestions?.map(s => (
              <div key={s.id} className="row-between" style={{ padding: '12px 0', borderTop: '1px solid var(--line)' }}>
                <div>
                  <strong>{label(s)}</strong>
                  <div className="muted">{s.quantity === 0 ? <span className="pill pill-out">Out of Stock</span> : `${s.quantity} in stock`}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span className="muted">Suggest {s.suggestedQuantity} sacks</span>
                  <button className="btn btn-small" onClick={() => addItem(fromSuggestion(s))} disabled={inList.has(s.id)}>{inList.has(s.id) ? 'Added' : '+ Add'}</button>
                </div>
              </div>
            ))}
          </section>
        </div>

        <form className="card" style={{ position: 'sticky', top: 68 }} onSubmit={submit}>
          <h2>Order list ({items.length})</h2>
          {items.length === 0 ? <Empty>Your order list is empty.</Empty> : (
            <>
              {items.map(i => (
                <div key={i.product} className="row-between" style={{ marginBottom: 12 }}>
                  <div><strong>{label(i)}</strong><div className="muted">{i.stock} in stock</div></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input type="number" style={{ width: 60 }} value={i.quantity} onChange={(e) => setQty(i.product, e.target.value)} />
                    <button type="button" className="link-btn" onClick={() => remove(i.product)}>Remove</button>
                  </div>
                </div>
              ))}
              <button type="button" className="link-btn" onClick={clear}>Clear list</button>
            </>
          )}
          <div style={{ marginTop: 16 }}>
            <label htmlFor="note">Note (optional)</label>
            <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Supplier, delivery date, anything the buyer should know" />
          </div>
          <p className="muted">{items.length} lines · {stacks} sacks</p>
          <button className="btn" disabled={busy || items.length === 0} style={{ width: '100%' }}>{busy ? 'Placing…' : 'Place order'}</button>
        </form>
      </div>
    </div>
  );
}
