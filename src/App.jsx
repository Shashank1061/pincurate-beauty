import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import BoardStrip from './components/BoardStrip';
import MasonryGrid from './components/MasonryGrid';
import ShopTheLook from './components/ShopTheLook';
import ProductModal from './components/ProductModal';
import SavedDrawer from './components/SavedDrawer';
import Footer from './components/Footer';
import { isCreatorMode } from './config';
import AdminDashboard from './components/AdminDashboard';
import { cloudCatalogConfigured, getProducts } from './lib/cloudCatalog';
import {
  BOARDS,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
  LOOKBOOK_SCENE,
} from './data/defaultCatalog';

// The creator studio is ~45 kB and only the owner uses it, so shoppers never download it.
const PinStudioModal = lazy(() => import('./components/PinStudioModal'));

const SAVED_KEY = 'atelier_finds_saved_v1';
const DRAFT_KEY = 'atelier_finds_draft_v2';
const LEGACY_KEYS = ['atelier_finds_products_v1', 'atelier_finds_settings_v1'];
const PAGE_SIZE = 12;

function hashString(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

// Fingerprint of the deployed catalog. A creator's local draft is only honoured while it
// was started from this exact catalog, so redeploying always shows the new catalog.
const CATALOG_VERSION = hashString(
  JSON.stringify([DEFAULT_PRODUCTS, DEFAULT_SETTINGS, BOARDS, LOOKBOOK_SCENE])
);

function loadStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveStoredJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / privacy-mode failures
  }
}

function loadDraft(creatorMode) {
  try {
    // Older versions stored the whole catalog for every visitor, which froze the
    // storefront at whatever they saw first. Clean that up.
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
  if (!creatorMode) return null;
  const draft = loadStoredJson(DRAFT_KEY, null);
  return draft && draft.base === CATALOG_VERSION ? draft : null;
}

export default function App() {
  const [adminRoute, setAdminRoute] = useState(() => window.location.hash === '#admin');
  const [creatorMode] = useState(() => isCreatorMode());
  const [draft] = useState(() => loadDraft(creatorMode));
  const [settings, setSettings] = useState(() => draft?.settings ?? DEFAULT_SETTINGS);
  const [products, setProducts] = useState(() => draft?.products ?? DEFAULT_PRODUCTS);
  const [savedIds, setSavedIds] = useState(() => loadStoredJson(SAVED_KEY, []));

  const [activeBoard, setActiveBoard] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);

  const [studioState, setStudioState] = useState({
    isOpen: false,
    tab: 'products',
    pinProductId: null,
  });

  // Private admin route is protected by Supabase authentication.
  useEffect(() => {
    const syncRoute = () => setAdminRoute(window.location.hash === '#admin');
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  // When cloud catalogue is configured, use it as the shared source of truth.
  // The bundled starter catalogue remains the fallback until the owner publishes it.
  useEffect(() => {
    if (!cloudCatalogConfigured) return;
    let cancelled = false;
    getProducts().then((remoteProducts) => {
      if (!cancelled && remoteProducts.length) setProducts(remoteProducts);
    }).catch(() => {
      // Keep the bundled catalogue visible if cloud service is temporarily unavailable.
    });
    return () => { cancelled = true; };
  }, []);

  // Shoppers only persist their wishlist. Catalog edits are a creator-only local draft.
  useEffect(() => {
    saveStoredJson(SAVED_KEY, savedIds);
  }, [savedIds]);

  useEffect(() => {
    if (creatorMode) saveStoredJson(DRAFT_KEY, { base: CATALOG_VERSION, products, settings });
  }, [creatorMode, products, settings]);

  // Handle Pinterest deep links (#find=id and #board=id)
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash || '';
      if (hash.startsWith('#find=')) {
        const id = decodeURIComponent(hash.slice(6));
        const match = products.find((p) => p.id === id);
        if (match) setSelectedProduct(match);
      } else if (hash.startsWith('#board=')) {
        const boardId = decodeURIComponent(hash.slice(7));
        if (BOARDS.some((b) => b.id === boardId)) {
          setActiveBoard(boardId);
        }
      } else if (hash === '#studio') {
        if (creatorMode) {
          setStudioState({ isOpen: true, tab: 'products', pinProductId: null });
        } else if (isCreatorMode()) {
          // Hash was changed in-page: reload so the draft and studio load cleanly.
          window.location.reload();
        }
      }
    };

    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [products, creatorMode]);

  const handleSelectBoard = (boardId) => {
    setActiveBoard(boardId);
    if (boardId === 'all') {
      if (window.location.hash.startsWith('#board=')) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } else {
      window.history.replaceState(null, '', `#board=${encodeURIComponent(boardId)}`);
    }
  };

  const handleOpenProduct = (product) => {
    setSelectedProduct(product);
    if (product?.id) {
      window.history.replaceState(null, '', `#find=${encodeURIComponent(product.id)}`);
    }
  };

  const handleCloseProduct = () => {
    setSelectedProduct(null);
    if (window.location.hash.startsWith('#find=')) {
      const fallbackHash = activeBoard !== 'all' ? `#board=${activeBoard}` : '';
      window.history.replaceState(null, '', `${window.location.pathname}${fallbackHash}`);
    }
  };

  const handleToggleSave = (productId) => {
    setSavedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleOpenStudio = (tab = 'products', pinProductId = null) => {
    setStudioState({ isOpen: true, tab, pinProductId });
  };

  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
  };

  const handleUpdateProduct = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
  };

  const handleDeleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setSavedIds((prev) => prev.filter((id) => id !== productId));
  };

  const handleResetCatalog = () => {
    setProducts(DEFAULT_PRODUCTS);
    setSettings(DEFAULT_SETTINGS);
  };

  const productCounts = useMemo(() => {
    const counts = { all: products.length };
    for (const board of BOARDS) {
      if (board.id !== 'all') {
        counts[board.id] = products.filter((p) => p.boardId === board.id).length;
      }
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (activeBoard !== 'all' && product.boardId !== activeBoard) {
        return false;
      }

      if (!q) return true;
      const haystack = [
        product.title,
        product.curatorNote,
        product.badge,
        ...(product.keywords || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, activeBoard, searchQuery]);

  const featuredProduct = useMemo(
    () => products.find((p) => p.featured) || products[0] || null,
    [products]
  );

  const savedProducts = useMemo(
    () => products.filter((p) => savedIds.includes(p.id)),
    [products, savedIds]
  );

  const stats = useMemo(() => {
    const ratings = products.map((p) => parseFloat(p.rating)).filter((n) => !Number.isNaN(n));
    const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return {
      avgRating: avg ? avg.toFixed(1) : null,
      productCount: products.length,
      boardCount: BOARDS.filter((b) => b.id !== 'all').length,
    };
  }, [products]);

  const activeBoardObj = BOARDS.find((b) => b.id === activeBoard) || BOARDS[0];

  if (adminRoute) return <AdminDashboard />;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F1B18]">
      <Navbar
        settings={settings}
        boards={BOARDS}
        activeBoard={activeBoard}
        onSelectBoard={handleSelectBoard}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        savedCount={savedProducts.length}
        onOpenSaved={() => setSavedDrawerOpen(true)}
        onOpenStudio={(tab) => handleOpenStudio(tab)}
        creatorMode={creatorMode}
      />

      <main className="flex-1">
        <HeroSection
          settings={settings}
          featuredProduct={featuredProduct}
          stats={stats}
          creatorMode={creatorMode}
          onSelectBoard={handleSelectBoard}
          onOpenProduct={handleOpenProduct}
          onOpenStudio={(tab) => handleOpenStudio(tab, featuredProduct?.id || null)}
        />

        <BoardStrip
          boards={BOARDS}
          activeBoard={activeBoard}
          onSelectBoard={handleSelectBoard}
          productCounts={productCounts}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2">
          <p className="text-xs text-[#6E655E]">We do not publish fixed prices or ratings here. Tap through to Amazon.in for current price, availability, variants and customer reviews.</p>
        </div>

        <MasonryGrid
          products={filteredProducts}
          activeBoardObj={activeBoardObj}
          settings={settings}
          savedIds={savedIds}
          creatorMode={creatorMode}
          pageSize={PAGE_SIZE}
          onToggleSave={handleToggleSave}
          onOpenProduct={handleOpenProduct}
          onOpenInPinStudio={(product) => handleOpenStudio('pin-maker', product.id)}
          onResetFilters={() => {
            handleSelectBoard('all');
            setSearchQuery('');
          }}
          searchQuery={searchQuery}
        />

        <ShopTheLook
          scene={LOOKBOOK_SCENE}
          products={products}
          settings={settings}
          onOpenProduct={handleOpenProduct}
        />
      </main>

      <Footer
        settings={settings}
        boards={BOARDS}
        onSelectBoard={handleSelectBoard}
        onOpenStudio={(tab) => handleOpenStudio(tab)}
        creatorMode={creatorMode}
      />

      <ProductModal
        product={selectedProduct}
        settings={settings}
        boards={BOARDS}
        isSaved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        onToggleSave={handleToggleSave}
        onClose={handleCloseProduct}
        creatorMode={creatorMode}
        onOpenInPinStudio={(product) => handleOpenStudio('pin-maker', product.id)}
      />

      <SavedDrawer
        isOpen={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        savedProducts={savedProducts}
        settings={settings}
        onToggleSave={handleToggleSave}
        onOpenProduct={handleOpenProduct}
      />

      {creatorMode && studioState.isOpen && (
        <Suspense fallback={null}>
          <PinStudioModal
            isOpen={studioState.isOpen}
            initialTab={studioState.tab}
            initialPinProductId={studioState.pinProductId}
            onClose={() => setStudioState((prev) => ({ ...prev, isOpen: false }))}
            products={products}
            boards={BOARDS}
            settings={settings}
            onUpdateSettings={setSettings}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onImportProducts={(imported) => setProducts(imported)}
            onResetCatalog={handleResetCatalog}
          />
        </Suspense>
      )}
    </div>
  );
}
