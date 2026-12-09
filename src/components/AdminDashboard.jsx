import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, LogOut, Pencil, RefreshCw, Save, Trash2 } from 'lucide-react';
import { BOARDS, DEFAULT_PRODUCTS } from '../data/defaultCatalog';
import { cloudCatalogConfigured, deleteProduct, getProducts, getStoredSession, saveProducts, signIn, signOut, uploadProductImage } from '../lib/cloudCatalog';

const blank = { title: '', boardId: 'sunscreen', asin: '', amazonUrl: '', price: '', imageUrl: '', badge: '', curatorNote: '', keywords: '' };
const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42);

export default function AdminDashboard() {
  const [session, setSession] = useState(() => getStoredSession());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try { setProducts(await getProducts()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { if (session?.access_token && cloudCatalogConfigured) load(); }, [session]);

  const updateField = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({ ...blank, ...product, keywords: (product.keywords || []).join(', ') });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const resetForm = () => { setEditingId(''); setForm(blank); };

  const handleImage = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Choose an image file.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Image must be 5 MB or smaller.'); return; }
    setUploading(true); setError('');
    try { updateField('imageUrl', await uploadProductImage(file, session)); setMessage('Image uploaded. Save the product to publish it.'); }
    catch (e) { setError(e.message); }
    finally { setUploading(false); }
  };

  const handleSave = async (event) => {
    event.preventDefault(); setError(''); setMessage('');
    if (!form.title.trim()) { setError('Enter a product title.'); return; }
    if (!form.imageUrl.trim()) { setError('Add an image URL or upload a product image.'); return; }
    const asinMatch = (form.asin || form.amazonUrl).match(/(?:\/dp\/|\/gp\/product\/)?([A-Z0-9]{10})/i);
    const asin = asinMatch?.[1]?.toUpperCase() || '';
    const product = {
      id: editingId || `${slug(form.title)}-${Date.now().toString(36)}`,
      title: form.title.trim(), boardId: form.boardId, price: form.price.trim() || 'Check latest price',
      asin, amazonUrl: form.amazonUrl.trim(), imageUrl: form.imageUrl.trim(), aspectRatio: '3/4',
      badge: form.badge.trim(), rating: '', reviews: '', featured: false,
      curatorNote: form.curatorNote.trim(), highlights: [],
      keywords: form.keywords.split(',').map((item) => item.trim()).filter(Boolean),
    };
    const next = editingId ? products.map((item) => item.id === editingId ? product : item) : [product, ...products];
    setLoading(true);
    try { await saveProducts(next, session); setProducts(next); resetForm(); setMessage('Product saved and published to your storefront.'); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product from your live storefront?')) return;
    setError('');
    try { await deleteProduct(id, session); const next = products.filter((p) => p.id !== id); setProducts(next); await saveProducts(next, session); setMessage('Product deleted.'); }
    catch (e) { setError(e.message); }
  };

  const publishStarter = async () => {
    setLoading(true); setError('');
    try { await saveProducts(DEFAULT_PRODUCTS, session); setProducts(DEFAULT_PRODUCTS); setMessage('Starter catalogue published to cloud storage.'); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleLogin = async (event) => {
    event.preventDefault(); setLoading(true); setError('');
    try { setSession(await signIn(email, password)); setMessage('Signed in.'); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const categoryOptions = useMemo(() => BOARDS.filter((board) => board.id !== 'all'), []);

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#1F1B18]">
      <header className="sticky top-0 z-20 border-b border-[#E6DDD0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <div><a href="/" className="text-xs text-[#8A7668] hover:text-[#C45C3E]">← Back to storefront</a><h1 className="font-editorial text-2xl font-semibold">Pincurate Admin</h1></div>
          {session && <button onClick={() => { signOut(); setSession(null); setProducts([]); }} className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD0] px-4 py-2 text-sm"><LogOut size={16}/> Sign out</button>}
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {!cloudCatalogConfigured && <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm">Cloud storage is not configured. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your Netlify environment variables, then redeploy.</div>}
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
        {message && <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">{message}</div>}
        {!session ? (
          <section className="mx-auto max-w-md rounded-3xl border border-[#E6DDD0] bg-white p-7 shadow-sm">
            <h2 className="font-editorial text-3xl font-semibold">Admin sign in</h2><p className="mt-2 text-sm text-[#6E655E]">Sign in with the administrator account you create in Supabase.</p>
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <label className="block text-sm font-medium">Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-3" /></label>
              <label className="block text-sm font-medium">Password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-3" /></label>
              <button disabled={!cloudCatalogConfigured || loading} className="w-full rounded-xl bg-[#1F1B18] px-4 py-3 font-semibold text-white disabled:opacity-50">{loading ? 'Signing in…' : 'Sign in'}</button>
            </form>
          </section>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-editorial text-3xl font-semibold">Products <span className="text-base text-[#8A7668]">({products.length})</span></h2><p className="text-sm text-[#6E655E]">Changes publish directly to your live storefront.</p></div><div className="flex gap-2"><button onClick={load} className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD0] bg-white px-4 py-2 text-sm"><RefreshCw size={15}/> Refresh</button>{products.length === 0 && <button onClick={publishStarter} disabled={loading} className="rounded-full bg-[#C45C3E] px-4 py-2 text-sm font-semibold text-white">Publish starter products</button>}</div></div>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <form onSubmit={handleSave} className="h-fit space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-5">
                <h3 className="font-editorial text-2xl font-semibold">{editingId ? 'Edit product' : 'Add a product'}</h3>
                <label className="block text-sm font-medium">Product name *<input required value={form.title} onChange={(e) => updateField('title', e.target.value)} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2.5" placeholder="e.g. Daily SPF 50 sunscreen"/></label>
                <label className="block text-sm font-medium">Category<select value={form.boardId} onChange={(e) => updateField('boardId', e.target.value)} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2.5">{categoryOptions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
                <label className="block text-sm font-medium">Amazon.in URL or ASIN<input value={form.amazonUrl || form.asin} onChange={(e) => { const value = e.target.value; updateField(value.includes('amazon.') ? 'amazonUrl' : 'asin', value); }} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2.5" placeholder="https://www.amazon.in/dp/…"/></label>
                <label className="block text-sm font-medium">Image URL<input value={form.imageUrl} onChange={(e) => updateField('imageUrl', e.target.value)} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2.5" placeholder="https://… or upload below"/></label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C45C3E] bg-[#FCF7F2] px-4 py-4 text-sm font-semibold text-[#A34C35]"><ImagePlus size={18}/>{uploading ? 'Uploading…' : 'Upload product image'}<input type="file" accept="image/*" className="hidden" onChange={(e) => handleImage(e.target.files?.[0])}/></label>
                {form.imageUrl && <img src={form.imageUrl} alt="Product preview" className="h-36 w-28 rounded-xl border border-[#E6DDD0] object-cover"/>}
                <label className="block text-sm font-medium">Badge<input value={form.badge} onChange={(e) => updateField('badge', e.target.value)} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2.5" placeholder="Everyday essential"/></label>
                <label className="block text-sm font-medium">Short product note<textarea rows="3" value={form.curatorNote} onChange={(e) => updateField('curatorNote', e.target.value)} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2.5"/></label>
                <label className="block text-sm font-medium">Search keywords <span className="font-normal text-[#8A7668]">(comma-separated)</span><input value={form.keywords} onChange={(e) => updateField('keywords', e.target.value)} className="mt-1 w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2.5"/></label>
                <div className="flex gap-2"><button disabled={loading || uploading} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F1B18] px-4 py-3 font-semibold text-white disabled:opacity-50"><Save size={16}/>{loading ? 'Saving…' : editingId ? 'Save changes' : 'Publish product'}</button>{editingId && <button type="button" onClick={resetForm} className="rounded-xl border border-[#E6DDD0] px-4">Cancel</button>}</div>
              </form>
              <section className="space-y-3">
                <h3 className="font-editorial text-2xl font-semibold">Live catalogue</h3>
                {loading && products.length === 0 ? <p className="text-sm text-[#6E655E]">Loading products…</p> : products.map((product) => <article key={product.id} className="flex gap-3 rounded-2xl border border-[#E6DDD0] bg-white p-3"><img src={product.imageUrl} alt="" className="h-24 w-20 rounded-xl bg-[#F3EDE3] object-cover"/><div className="min-w-0 flex-1"><p className="font-semibold">{product.title}</p><p className="mt-1 text-xs text-[#8A7668]">{categoryOptions.find((b) => b.id === product.boardId)?.shortName || product.boardId} · {product.asin || 'No ASIN'}</p><div className="mt-3 flex gap-2"><button onClick={() => startEdit(product)} className="inline-flex items-center gap-1 rounded-full border border-[#E6DDD0] px-3 py-1.5 text-xs"><Pencil size={13}/> Edit</button><button onClick={() => handleDelete(product.id)} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs text-red-700"><Trash2 size={13}/> Delete</button></div></div></article>)}
                {!loading && products.length === 0 && <div className="rounded-2xl border border-dashed border-[#D9CDBF] p-8 text-center text-sm text-[#6E655E]">No cloud products yet. Publish the starter catalogue or add your first product.</div>}
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
