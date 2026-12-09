import React, { useState } from 'react';
import { X, Heart, ArrowUpRight, Trash2, Copy, Check } from 'lucide-react';
import { useDialog } from '../hooks/useDialog';
import { buildAffiliateUrl, buildPinLink } from '../utils/affiliate';

export default function SavedDrawer({
  isOpen,
  onClose,
  savedProducts,
  settings,
  onToggleSave,
  onOpenProduct,
}) {
  const [copiedList, setCopiedList] = useState(false);
  const dialogRef = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const handleCopySavedLinks = async () => {
    const lines = savedProducts.map(
      (p) => `• ${p.title} (${p.price || 'Check latest price'}) — ${buildPinLink(p)}`
    );
    try {
      await navigator.clipboard.writeText(
        `My Saved ${settings.brandName} Finds:\n\n${lines.join('\n')}`
      );
      setCopiedList(true);
      setTimeout(() => setCopiedList(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1F1B18]/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Saved finds"
        tabIndex={-1}
        className="w-full max-w-md bg-[#FAF7F2] h-full border-l border-[#E6DDD0] shadow-2xl flex flex-col outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6DDD0]">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 fill-[#C45C3E] text-[#C45C3E]" />
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1F1B18] leading-none">
                Saved Finds
              </h2>
              <p className="text-xs text-[#6E655E] mt-1">
                Your personal Pinterest shopping shortlist
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DDD0] bg-white hover:bg-[#F3EDE3] text-[#1F1B18] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {savedProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D6C9B8] bg-white/60 p-8 text-center space-y-2 mt-8">
              <Heart className="w-7 h-7 text-[#C45C3E]/60 mx-auto" />
              <p className="font-editorial text-xl font-semibold text-[#1F1B18]">
                No saved finds yet
              </p>
              <p className="text-xs text-[#6E655E]">
                Tap the heart on any pin card to bookmark your favorite Amazon pieces here.
              </p>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div
                key={product.id}
                className="flex gap-3.5 rounded-2xl bg-white border border-[#E6DDD0] p-3 shadow-2xs"
              >
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  onClick={() => {
                    onClose();
                    onOpenProduct(product);
                  }}
                  className="h-20 w-16 rounded-xl object-cover bg-[#F3EDE3] shrink-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProduct(product);
                        }}
                        className="text-left font-editorial text-lg font-semibold text-[#1F1B18] hover:text-[#C45C3E] leading-tight truncate cursor-pointer"
                      >
                        {product.title}
                      </button>
                      <span className="text-xs font-bold text-[#1F1B18] shrink-0">
                        {product.price}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <a
                      href={buildAffiliateUrl(product, settings)}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#1F1B18] hover:bg-[#C45C3E] px-3 py-1 text-[11px] font-semibold text-[#FAF7F2] transition-colors"
                    >
                      <span>Shop Amazon</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onToggleSave(product.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#6E655E] hover:text-[#C45C3E] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {savedProducts.length > 0 && (
          <div className="border-t border-[#E6DDD0] p-5 bg-white space-y-2.5">
            <button
              type="button"
              onClick={handleCopySavedLinks}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F3EDE3] hover:bg-[#E6DDD0] px-4 py-2.5 text-xs font-semibold text-[#1F1B18] transition-colors cursor-pointer"
            >
              {copiedList ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#6B7B66]" />
                  <span>Copied Shareable Shortlist!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Shareable Shortlist</span>
                </>
              )}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
