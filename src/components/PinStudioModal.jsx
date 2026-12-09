import React, { useEffect, useRef, useState } from 'react';
import { useDialog } from '../hooks/useDialog';
import { disableCreatorMode } from '../config';
import {
  X,
  Plus,
  Download,
  Copy,
  Check,
  Trash2,
  Pencil,
  RotateCcw,
  Upload,
  Sparkles,
  Settings2,
  Package,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import {
  AMAZON_DOMAINS,
  buildAffiliateUrl,
  buildProductDeepLink,
  extractAsin,
} from '../utils/affiliate';
import {
  PIN_TEMPLATES,
  generatePinterestSeoCopy,
  renderPinToCanvas,
} from '../utils/pinCanvas';
import { LOOKBOOK_SCENE } from '../data/defaultCatalog';

const EMPTY_PRODUCT_FORM = {
  id: '',
  title: '',
  boardId: 'sunscreen',
  price: '',
  asin: '',
  amazonUrl: '',
  imageUrl: './images/beauty-foxtale.webp',
  aspectRatio: '2/3',
  badge: "Editor's Pick",
  rating: '',
  reviews: '',
  curatorNote: '',
  keywords: 'beauty, skincare, amazonindia, pinterestfinds',
};

export default function PinStudioModal({
  isOpen,
  initialTab = 'products',
  initialPinProductId = null,
  onClose,
  products,
  boards,
  settings,
  onUpdateSettings,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onImportProducts,
  onResetCatalog,
}) {
  const dialogRef = useDialog(isOpen, onClose);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);
  const [formError, setFormError] = useState('');

  const initialTargetProduct =
    products.find((p) => p.id === (initialPinProductId || products[0]?.id)) ||
    products[0] ||
    null;

  // Pin Maker state
  const canvasRef = useRef(null);
  const [selectedPinProductId, setSelectedPinProductId] = useState(
    initialTargetProduct?.id || ''
  );
  const [pinTemplate, setPinTemplate] = useState('editorial-frame');
  const [pinHeadline, setPinHeadline] = useState(initialTargetProduct?.title || '');
  const [pinSubtitle, setPinSubtitle] = useState(initialTargetProduct?.curatorNote || '');
  const [pinPrice, setPinPrice] = useState(initialTargetProduct?.price || '');
  const [pinBadge, setPinBadge] = useState(
    initialTargetProduct?.badge || 'AMAZON CURATED FIND'
  );
  const [pinCta, setPinCta] = useState('SHOP THIS FIND ON AMAZON');
  const [pinCustomImage, setPinCustomImage] = useState('');
  const [copiedField, setCopiedField] = useState('');
  const [canvasError, setCanvasError] = useState('');

  const activePinProduct =
    products.find((p) => p.id === selectedPinProductId) || products[0] || null;

  const selectPinProduct = (productId) => {
    setSelectedPinProductId(productId);
    const next = products.find((p) => p.id === productId);
    if (!next) return;
    setPinHeadline(next.title);
    setPinSubtitle(next.curatorNote);
    setPinPrice(next.price);
    setPinBadge(next.badge || 'AMAZON CURATED FIND');
    setPinCustomImage('');
  };

  // Re-render 1000x1500 Pin Canvas whenever Pin Maker options update
  useEffect(() => {
    if (!isOpen || activeTab !== 'pin-maker' || !canvasRef.current || !activePinProduct) {
      return;
    }
    let cancelled = false;
    renderPinToCanvas(canvasRef.current, {
      templateId: pinTemplate,
      imageUrl: pinCustomImage || activePinProduct.imageUrl,
      headline: pinHeadline || activePinProduct.title,
      subtitle: pinSubtitle,
      price: pinPrice,
      badge: pinBadge,
      ctaText: pinCta,
      brandHandle: settings.pinterestHandle || 'Pincurate',
    }).catch(() => {
      if (!cancelled) {
        setCanvasError(
          'External image blocked cross-origin export. Use a local/uploaded image for PNG download.'
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    activeTab,
    activePinProduct,
    pinTemplate,
    pinHeadline,
    pinSubtitle,
    pinPrice,
    pinBadge,
    pinCta,
    pinCustomImage,
    settings.pinterestHandle,
  ]);

  if (!isOpen) return null;

  const boardOptions = boards.filter((b) => b.id !== 'all');

  const handleAmazonInputChange = (val) => {
    const parsedAsin = extractAsin(val);
    const isUrl = /^https?:\/\//i.test(val.trim());
    setForm((prev) => ({
      ...prev,
      amazonUrl: isUrl ? val : prev.amazonUrl,
      asin: parsedAsin || (!isUrl ? val.toUpperCase().slice(0, 10) : prev.asin),
    }));
  };

  const handleImageFileUpload = (file, target = 'product') => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (target === 'pin') {
          setPinCustomImage(reader.result);
        } else {
          setForm((prev) => ({ ...prev, imageUrl: reader.result }));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProductSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim()) {
      setFormError('Please enter a product title. Price is optional; leave it blank to show “Check latest price”.');
      return;
    }

    const keywordsArray = form.keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    const payload = {
      id:
        editingId ||
        `${form.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 32)}-${Date.now().toString(36).slice(-4)}`,
      title: form.title.trim(),
      boardId: form.boardId,
      price: form.price.trim() || 'Check latest price',
      asin: extractAsin(form.asin || form.amazonUrl),
      amazonUrl: form.amazonUrl.trim(),
      imageUrl: form.imageUrl.trim() || './images/beauty-foxtale.webp',
      aspectRatio: form.aspectRatio,
      badge: form.badge.trim(),
      rating: form.rating || '',
      reviews: form.reviews || '',
      curatorNote:
        form.curatorNote.trim() ||
        'Hand-picked aesthetic Amazon find curated for our Pinterest community.',
      highlights: [],
      keywords: keywordsArray,
    };

    if (editingId) {
      onUpdateProduct(payload);
      setEditingId(null);
    } else {
      onAddProduct(payload);
    }
    setForm(EMPTY_PRODUCT_FORM);
  };

  const startEditProduct = (product) => {
    setEditingId(product.id);
    setForm({
      ...EMPTY_PRODUCT_FORM,
      ...product,
      keywords: (product.keywords || []).join(', '),
    });
  };

  const handleDownloadPinPng = () => {
    if (!canvasRef.current || !activePinProduct) return;
    try {
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${activePinProduct.id}-pinterest-pin.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setCanvasError(
        'Canvas export blocked by external image CORS. Upload a local photo or pick a built-in image.'
      );
    }
  };

  const handleExportCatalogJson = () => {
    const blob = new Blob([JSON.stringify({ settings, products }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'atelier-finds-catalog.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPublishModule = () => {
    const moduleText = `export const DEFAULT_SETTINGS = ${JSON.stringify(settings, null, 2)};\n\nexport const BOARDS = ${JSON.stringify(boards, null, 2)};\n\nexport const DEFAULT_PRODUCTS = ${JSON.stringify(products, null, 2)};\n\nexport const LOOKBOOK_SCENE = ${JSON.stringify(LOOKBOOK_SCENE, null, 2)};\n`;
    const blob = new Blob([moduleText], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'defaultCatalog.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJsonFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onImportProducts(parsed);
        } else if (Array.isArray(parsed.products)) {
          onImportProducts(parsed.products);
          if (parsed.settings) onUpdateSettings(parsed.settings);
        }
      } catch {
        setFormError('Invalid JSON catalog file.');
      }
    };
    reader.readAsText(file);
  };

  const copyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const previewAffiliateLink = buildAffiliateUrl(
    {
      asin: form.asin || 'B0C7K9M4L2',
      amazonUrl: form.amazonUrl,
      title: form.title || 'Sample Product',
    },
    settings
  );

  const seoCopy = activePinProduct
    ? generatePinterestSeoCopy(activePinProduct, settings.brandName)
    : { title: '', description: '' };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B18]/70 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Pin and Product Studio"
        tabIndex={-1}
        className="relative w-full max-w-6xl rounded-[28px] bg-[#FAF7F2] border border-[#E6DDD0] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Studio Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-white border-b border-[#E6DDD0]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C45C3E] text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1F1B18] leading-none">
                Pin &amp; Product Studio
              </h2>
              <p className="text-xs text-[#6E655E] mt-0.5">
                Manage Amazon affiliate products &amp; export 1000×1500 Pinterest Pin graphics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tabs */}
            <div className="flex rounded-full bg-[#F3EDE3] p-1 border border-[#E6DDD0]">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'products'
                    ? 'bg-[#1F1B18] text-white'
                    : 'text-[#6E655E] hover:text-[#1F1B18]'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>Products ({products.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pin-maker')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'pin-maker'
                    ? 'bg-[#C45C3E] text-white'
                    : 'text-[#6E655E] hover:text-[#1F1B18]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Pin Graphic Studio</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-[#1F1B18] text-white'
                    : 'text-[#6E655E] hover:text-[#1F1B18]'
                }`}
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Affiliate Settings</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close studio"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD0] bg-[#FAF7F2] hover:bg-[#F3EDE3] text-[#1F1B18] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Studio Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: PRODUCTS MANAGER */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Form: Add / Edit Product */}
              <form
                onSubmit={handleProductSubmit}
                className="lg:col-span-5 rounded-2xl bg-white border border-[#E6DDD0] p-5 space-y-4 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-2xl font-semibold text-[#1F1B18]">
                    {editingId ? 'Edit Affiliate Product' : 'Add Amazon Product'}
                  </h3>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setForm(EMPTY_PRODUCT_FORM);
                      }}
                      className="text-xs text-[#C45C3E] hover:underline cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                {formError && (
                  <p className="rounded-xl bg-[#C45C3E]/10 border border-[#C45C3E]/30 px-3 py-2 text-xs text-[#C45C3E]">
                    {formError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                    Paste Amazon URL or ASIN
                  </label>
                  <input
                    type="text"
                    value={form.amazonUrl || form.asin}
                    onChange={(e) => handleAmazonInputChange(e.target.value)}
                    placeholder="https://amazon.in/dp/ASIN or paste an ASIN"
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                  />
                  <p className="text-[11px] text-[#6E655E] mt-1 font-mono truncate">
                    Auto-tagged link: {previewAffiliateLink}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      Product Title *
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Daily SPF 50 sunscreen"
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      Price (optional)
                    </label>
                    <input
                      type="text"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="Leave blank to show Check latest price"
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      Pinterest Board
                    </label>
                    <select
                      value={form.boardId}
                      onChange={(e) => setForm({ ...form, boardId: e.target.value })}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                    >
                      {boardOptions.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      Card Aspect Ratio
                    </label>
                    <select
                      value={form.aspectRatio}
                      onChange={(e) => setForm({ ...form, aspectRatio: e.target.value })}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                    >
                      <option value="2/3">2:3 (Classic Tall Pin)</option>
                      <option value="3/4">3:4 (Editorial Portrait)</option>
                      <option value="4/5">4:5 (Compact Portrait)</option>
                      <option value="1/1">1:1 (Square)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                    Badge &amp; Image URL (or Upload Photo)
                  </label>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <input
                      type="text"
                      value={form.badge}
                      onChange={(e) => setForm({ ...form, badge: e.target.value })}
                      placeholder="Editor’s note badge"
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C45C3E]/60 bg-[#FAF7F2] hover:bg-[#F3EDE3] px-3 py-2 text-xs font-semibold text-[#C45C3E] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageFileUpload(e.target.files?.[0], 'product')}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="./images/beauty-foxtale.webp or https://..."
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                    Why We Love It (Editorial Pin Note)
                  </label>
                  <textarea
                    rows={2}
                    value={form.curatorNote}
                    onChange={(e) => setForm({ ...form, curatorNote: e.target.value })}
                    placeholder="Short, persuasive description that converts Pinterest visitors..."
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C45C3E] hover:bg-[#A5472C] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingId ? 'Save Product Changes' : 'Add to Storefront'}</span>
                </button>
              </form>

              {/* Right List: Current Products + JSON Backup */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white border border-[#E6DDD0] px-4 py-3">
                  <span className="text-xs font-semibold text-[#1F1B18]">
                    Catalog Backup &amp; Publish
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportPublishModule}
                      className="inline-flex items-center gap-1 rounded-full bg-[#1F1B18] hover:bg-[#C45C3E] px-3 py-1.5 text-[11px] font-semibold text-[#FAF7F2] transition-colors cursor-pointer"
                      title="Download src/data/defaultCatalog.js to publish your changes to all visitors"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export defaultCatalog.js</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCatalogJson}
                      className="inline-flex items-center gap-1 rounded-full bg-[#F3EDE3] hover:bg-[#E6DDD0] px-3 py-1.5 text-[11px] font-semibold text-[#1F1B18] cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export JSON</span>
                    </button>
                    <label className="inline-flex items-center gap-1 rounded-full bg-[#F3EDE3] hover:bg-[#E6DDD0] px-3 py-1.5 text-[11px] font-semibold text-[#1F1B18] cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>Import JSON</span>
                      <input
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={(e) => handleImportJsonFile(e.target.files?.[0])}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={onResetCatalog}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E6DDD0] hover:bg-[#F3EDE3] px-3 py-1.5 text-[11px] font-medium text-[#6E655E] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Demo</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3.5 rounded-2xl bg-white border border-[#E6DDD0] p-3 hover:border-[#C45C3E]/40 transition-colors"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="h-16 w-14 rounded-xl object-cover bg-[#F3EDE3] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-editorial text-lg font-semibold text-[#1F1B18] truncate">
                            {product.title}
                          </h4>
                          <span className="rounded-full bg-[#F3EDE3] px-2 py-0.5 text-[11px] font-bold text-[#1F1B18]">
                            {product.price}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6E655E] truncate">
                          ASIN: {product.asin || 'Search'} • Board:{' '}
                          {boards.find((b) => b.id === product.boardId)?.shortName || product.boardId}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            selectPinProduct(product.id);
                            setActiveTab('pin-maker');
                          }}
                          className="rounded-full bg-[#C45C3E]/10 hover:bg-[#C45C3E] text-[#C45C3E] hover:text-white px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer"
                          title="Create Pinterest Pin Graphic"
                        >
                          Make Pin
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditProduct(product)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DDD0] hover:bg-[#F3EDE3] text-[#1F1B18] cursor-pointer"
                          title="Edit product"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DDD0] hover:bg-[#C45C3E]/10 hover:text-[#C45C3E] text-[#6E655E] cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PINTEREST PIN GRAPHIC GENERATOR */}
          {activeTab === 'pin-maker' && activePinProduct && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Controls */}
              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-2xl bg-white border border-[#E6DDD0] p-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      1. Select Product to Promote
                    </label>
                    <select
                      value={activePinProduct.id}
                      onChange={(e) => selectPinProduct(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#C45C3E]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.price})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F1B18] mb-2">
                      2. Choose 2:3 Editorial Pin Template
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {PIN_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setPinTemplate(tpl.id)}
                          className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                            pinTemplate === tpl.id
                              ? 'border-[#C45C3E] bg-[#C45C3E]/8 shadow-2xs'
                              : 'border-[#E6DDD0] bg-[#FAF7F2] hover:bg-[#F3EDE3]'
                          }`}
                        >
                          <p className="text-xs font-bold text-[#1F1B18]">{tpl.name}</p>
                          <p className="text-[10px] text-[#6E655E] mt-0.5 leading-snug">
                            {tpl.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                        Pin Headline
                      </label>
                      <input
                        type="text"
                        value={pinHeadline}
                        onChange={(e) => setPinHeadline(e.target.value)}
                        className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                          Badge
                        </label>
                        <input
                          type="text"
                          value={pinBadge}
                          onChange={(e) => setPinBadge(e.target.value)}
                          className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-2.5 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                          Price
                        </label>
                        <input
                          type="text"
                          value={pinPrice}
                          onChange={(e) => setPinPrice(e.target.value)}
                          className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-2.5 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                      Pin Hook / Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={pinSubtitle}
                      onChange={(e) => setPinSubtitle(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 items-end">
                    <div>
                      <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                        CTA Pill Copy
                      </label>
                      <input
                        type="text"
                        value={pinCta}
                        onChange={(e) => setPinCta(e.target.value)}
                        className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                      />
                    </div>
                    <label className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] hover:bg-[#F3EDE3] px-3 py-2 text-xs font-semibold text-[#1F1B18] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Swap Pin Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageFileUpload(e.target.files?.[0], 'pin')}
                      />
                    </label>
                  </div>
                </div>

                {/* SEO Publishing Kit */}
                <div className="rounded-2xl bg-white border border-[#E6DDD0] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-editorial text-xl font-semibold text-[#1F1B18]">
                      Pinterest SEO Publishing Kit
                    </h4>
                    <span className="text-[11px] text-[#6B7B66] font-semibold">
                      Ready to paste
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] p-2.5">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#6E655E] block">
                          Pin Destination URL (Deep Link)
                        </span>
                        <span className="font-mono text-[11px] text-[#1F1B18] truncate block">
                          {buildProductDeepLink(activePinProduct.id)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          copyText('deeplink', buildProductDeepLink(activePinProduct.id))
                        }
                        className="shrink-0 rounded-full bg-white border border-[#E6DDD0] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                      >
                        {copiedField === 'deeplink' ? (
                          <Check className="w-3.5 h-3.5 text-[#6B7B66]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-start justify-between gap-2 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] p-2.5">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#6E655E] block">
                          SEO Pin Title &amp; Description
                        </span>
                        <p className="text-[#1F1B18] font-medium mt-0.5">{seoCopy.title}</p>
                        <p className="text-[#6E655E] mt-1 leading-relaxed">
                          {seoCopy.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          copyText('seo', `${seoCopy.title}\n\n${seoCopy.description}`)
                        }
                        className="shrink-0 rounded-full bg-white border border-[#E6DDD0] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                      >
                        {copiedField === 'seo' ? (
                          <Check className="w-3.5 h-3.5 text-[#6B7B66]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Live 1000x1500 Canvas Preview */}
              <div className="lg:col-span-6 flex flex-col items-center space-y-4">
                <div className="rounded-3xl bg-[#EAE0D2] p-4 border border-[#D6C9B8] shadow-inner">
                  <canvas
                    ref={canvasRef}
                    className="w-[300px] sm:w-[340px] h-auto rounded-2xl shadow-xl block bg-[#FAF7F2]"
                  />
                </div>

                {canvasError && (
                  <p className="text-xs text-[#C45C3E] text-center max-w-sm">
                    {canvasError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPinPng}
                    className="inline-flex items-center gap-2 rounded-full bg-[#C45C3E] hover:bg-[#A5472C] px-6 py-3 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download 1000×1500 Pin PNG</span>
                  </button>
                  <a
                    href="https://www.pinterest.com/pin-creation-tool/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-white hover:bg-[#F3EDE3] px-4 py-3 text-xs font-semibold text-[#1F1B18] transition-colors"
                  >
                    <span>Open Pinterest Uploader</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AFFILIATE & BRAND SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-[#E6DDD0] p-6 space-y-5">
              <div>
                <h3 className="font-editorial text-2xl font-semibold text-[#1F1B18]">
                  Amazon Associates &amp; Brand Configuration
                </h3>
                <p className="text-xs text-[#6E655E] mt-1">
                  Updates every Amazon shop button and affiliate disclosure across your storefront instantly.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                    Storefront Brand Name
                  </label>
                  <input
                    type="text"
                    value={settings.brandName}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, brandName: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                    Pinterest Handle
                  </label>
                  <input
                    type="text"
                    value={settings.pinterestHandle}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, pinterestHandle: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                    Amazon Associate Tracking ID (`tag=`)
                  </label>
                  <input
                    type="text"
                    value={settings.affiliateTag}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, affiliateTag: e.target.value })
                    }
                    placeholder="yourbrand-20"
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#C45C3E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                    Amazon Marketplace
                  </label>
                  <select
                    value={settings.amazonDomain}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, amazonDomain: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                  >
                    {AMAZON_DOMAINS.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F1B18] mb-1">
                  Required Amazon Associates Disclosure Text
                </label>
                <textarea
                  rows={2}
                  value={settings.disclosureText}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, disclosureText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                />
              </div>

              <div className="rounded-xl bg-[#F3EDE3] border border-[#E6DDD0] p-4 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6E655E]">
                  Live Affiliate Link Output Example
                </p>
                <p className="font-mono text-xs text-[#1F1B18] break-all">
                  {buildAffiliateUrl(products[0] || { asin: 'B0C7K9M4L2' }, settings)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#1F1B18]">Creator mode</p>
                <p className="text-[11px] text-[#6E655E]">
                  This Studio is hidden from shoppers. You unlocked it by opening{' '}
                  <code className="font-mono">/#studio</code> once in this browser. Edits are a private draft until you
                  export <code className="font-mono">defaultCatalog.js</code> and redeploy.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    disableCreatorMode();
                    window.location.hash = '';
                    window.location.reload();
                  }}
                  className="rounded-full border border-[#E6DDD0] bg-white hover:bg-[#F3EDE3] px-3 py-1 text-[11px] font-semibold text-[#1F1B18] cursor-pointer"
                >
                  Exit creator mode
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
