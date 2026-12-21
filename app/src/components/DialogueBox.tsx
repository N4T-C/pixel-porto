import React, { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { DistrictId } from '../data/portfolio';

interface Props {
  speaker: string;
  title?: string;
  portrait?: string;
  lines: string[];
  actionDistrict?: DistrictId;
  onClose: () => void;
  onOpenDistrict?: (district: DistrictId) => void;
}

export const DialogueBox: React.FC<Props> = ({
  speaker,
  title,
  portrait,
  lines,
  actionDistrict,
  onClose,
  onOpenDistrict,
}) => {
  const [idx, setIdx] = useState(0);
  const isLast = idx >= lines.length - 1;

  useEffect(() => {
    setIdx(0);
  }, [speaker, lines]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isLast) onClose();
        else setIdx((i) => i + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLast, onClose]);

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94vw] max-w-2xl"
      role="dialog"
      aria-modal="true"
      aria-label={speaker}
    >
      {/* Warm Parchment Pixel-RPG Dialogue Box */}
      <div className="rounded-xl p-3.5 sm:p-4 bg-[#fef3c7] text-[#1e1b18] border-[3px] border-[#3f2e21] shadow-[0_12px_36px_rgba(0,0,0,0.65),inset_0_0_0_2px_#fde68a]">
        <div className="flex items-start gap-3.5">
          {portrait && (
            <div className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[#f5deb3] border-2 border-[#78350f] flex items-end justify-center overflow-hidden shadow-inner">
              <img
                src={portrait}
                alt={speaker}
                className="w-14 h-16 sm:w-16 sm:h-20 object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#78350f] text-[#fef3c7]">
                <p className="font-pixel text-[10px] tracking-wide">{speaker}</p>
                {title && <span className="text-[10px] text-[#fde68a] font-mono hidden sm:inline">• {title}</span>}
              </div>
              <button
                onClick={onClose}
                aria-label="Close dialogue"
                className="text-[#78350f] hover:text-[#1e1b18] p-0.5 rounded hover:bg-[#fde68a]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm font-medium text-[#292524] leading-relaxed min-h-[2.8rem] select-text">
              {lines[idx]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t-2 border-[#d6c18a]">
          <span className="text-[11px] text-[#78350f] font-mono font-bold">
            {idx + 1} / {lines.length}
          </span>
          <div className="flex items-center gap-2">
            {actionDistrict && onOpenDistrict && (
              <button
                onClick={() => {
                  onClose();
                  onOpenDistrict(actionDistrict);
                }}
                className="text-xs px-3 py-1.5 rounded-lg bg-[#0f766e] text-white border-2 border-[#115e59] hover:bg-[#0d9488] font-bold transition"
              >
                Open District Panel
              </button>
            )}
            <button
              onClick={() => (isLast ? onClose() : setIdx((i) => i + 1))}
              className="inline-flex items-center gap-1 text-xs px-3.5 py-1.5 rounded-lg bg-[#d97706] text-white border-2 border-[#92400e] hover:bg-[#b45309] font-bold transition"
            >
              {isLast ? 'Close' : 'Next'} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
