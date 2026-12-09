import React, { useState } from 'react';
import { Sparkles, Check, Pin } from 'lucide-react';
import { NEWSLETTER_ENDPOINT } from '../config';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ settings, boards, onSelectBoard, onOpenStudio, creatorMode = false }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const pinterestUrl = `https://www.pinterest.com/${(settings.pinterestHandle || '').replace(/^@/, '')}/`;

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim() || status === 'loading') return;
    setStatus('loading');
    try {
      const res = await fetch(NEWSLETTER_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <footer className="mt-16 border-t border-[#E6DDD0] bg-[#F3EDE3]/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E6DDD0]">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C45C3E] text-[#FAF7F2] font-editorial text-lg italic font-semibold">
                {settings.brandName?.charAt(0) || 'P'}
              </div>
              <span className="font-editorial text-2xl font-semibold text-[#1F1B18]">
                {settings.brandName}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6E655E] max-w-sm leading-relaxed">
              {settings.tagline}. Beauty and personal-care finds from Amazon India, selected with practical product notes.
            </p>
            {settings.pinterestHandle && (
              <a
                href={pinterestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E6DDD0] hover:border-[#C45C3E]/50 px-3 py-1.5 text-xs font-medium text-[#1F1B18] transition-colors"
              >
                <Pin className="w-3.5 h-3.5 text-[#C45C3E]" />
                <span>Follow on Pinterest: {settings.pinterestHandle}</span>
              </a>
            )}
          </div>

          {/* Boards */}
          <div className="md:col-span-3 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E655E]">
              Shop by Board
            </p>
            <ul className="space-y-1.5 text-xs text-[#1F1B18]">
              {boards.map((board) => (
                <li key={board.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBoard(board.id);
                      document.getElementById('curated-feed')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-[#C45C3E] transition-colors cursor-pointer"
                  >
                    {board.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter (only when an endpoint is configured) + Creator Studio */}
          <div className="md:col-span-4 space-y-3">
            {NEWSLETTER_ENDPOINT && (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E655E]">
                  Sunday Pin Digest
                </p>
                <p className="text-xs text-[#6E655E]">
                  Get our latest beauty edits delivered once a week.
                </p>
                {status === 'success' ? (
                  <div
                    role="status"
                    className="inline-flex items-center gap-2 rounded-full bg-[#6B7B66]/15 px-4 py-2 text-xs font-semibold text-[#566350]"
                  >
                    <Check className="w-4 h-4" />
                    <span>You’re on the list!</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex gap-2">
                    <input
                      type="email"
                      required
                      aria-label="Email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="flex-1 min-w-0 rounded-full border border-[#E6DDD0] bg-white px-4 py-2 text-xs focus:outline-none focus:border-[#C45C3E]"
                    />
                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="rounded-full bg-[#1F1B18] hover:bg-[#C45C3E] disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      {status === 'loading' ? 'Joining…' : 'Join'}
                    </button>
                  </form>
                )}
                {status === 'error' && (
                  <p role="alert" className="text-[11px] text-[#A5472C]">
                    Couldn’t subscribe just now. Please try again in a moment.
                  </p>
                )}
              </>
            )}

            {creatorMode && (
              <button
                type="button"
                onClick={() => onOpenStudio('products')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C45C3E] hover:underline pt-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open Pin &amp; Product Studio</span>
              </button>
            )}
          </div>
        </div>

        {/* Compliance Disclosure */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#6E655E]">
          <p>{settings.disclosureText}</p>
          <p className="shrink-0">
            © {CURRENT_YEAR} {settings.brandName}. Built for Pinterest Creators.
          </p>
        </div>
      </div>
    </footer>
  );
}
