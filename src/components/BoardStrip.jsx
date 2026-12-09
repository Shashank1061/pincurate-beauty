import React from 'react';
import { Layers, Check } from 'lucide-react';

export default function BoardStrip({ boards, activeBoard, onSelectBoard, productCounts }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-4">
      <div className="flex items-end justify-between mb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C45C3E]">
            Curated Pinterest Boards
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F1B18]">
            Shop by Aesthetic Collection
          </h2>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#6E655E]">
          <Layers className="w-3.5 h-3.5" />
          Tap a board to filter pins
        </span>
      </div>

      <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
        {boards.map((board) => {
          const isActive = activeBoard === board.id;
          const count = productCounts[board.id] ?? 0;

          return (
            <button
              key={board.id}
              type="button"
              onClick={() => onSelectBoard(board.id)}
              className={`group relative flex items-center gap-3 rounded-2xl border p-2.5 pr-4 shrink-0 text-left transition-all cursor-pointer ${
                isActive
                  ? 'border-[#1F1B18] bg-[#1F1B18] text-[#FAF7F2] shadow-md'
                  : 'border-[#E6DDD0] bg-white hover:border-[#C45C3E]/50 hover:bg-[#F3EDE3]/60 text-[#1F1B18]'
              }`}
            >
              <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-[#F3EDE3] shrink-0">
                <img
                  src={board.coverImage}
                  alt={board.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {isActive && (
                  <div className="absolute inset-0 bg-[#C45C3E]/40 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white stroke-[2.5]" />
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs sm:text-sm font-semibold leading-snug whitespace-nowrap">
                  {board.name}
                </p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    isActive ? 'text-[#E6DDD0]' : 'text-[#6E655E]'
                  }`}
                >
                  {count} {count === 1 ? 'Pin' : 'Pins'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
