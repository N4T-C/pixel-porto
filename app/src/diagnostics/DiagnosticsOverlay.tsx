import React, { useEffect, useState } from 'react';
import { Bug, Download, X } from 'lucide-react';
import { diagnosticsStore } from './diagnosticsStore';

// Dev-only live diagnostics overlay (toggle with F3) + Export Logs button.
export const DiagnosticsOverlay: React.FC<{ activeOverlay: string }> = ({ activeOverlay }) => {
  const [open, setOpen] = useState(false);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    diagnosticsStore.updateSnapshot({ activeOverlay });
  }, [activeOverlay]);

  useEffect(() => {
    const unsub = diagnosticsStore.subscribe(() => forceUpdate((n) => n + 1));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F3') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unsub();
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // Keep cleanly hidden in production builds unless explicitly in dev mode
  if (!import.meta.env.DEV) return null;

  const snap = diagnosticsStore.snapshot;
  const errCount = diagnosticsStore.logs.filter(
    (l) => l.level === 'error' || l.level === 'react' || l.level === 'phaser' || l.level === 'network' || l.level === 'asset'
  ).length;

  return (
    <>
      {/* Tactile Pixel Export Logs Button (bottom-right on desktop) */}
      <div className="hidden sm:flex fixed bottom-3 right-3 z-50 items-center gap-1.5">
        <button
          onClick={() => setOpen((v) => !v)}
          title="Toggle Diagnostics HUD (F3)"
          className="pixel-btn px-2.5 py-1.5 bg-[#2b2118] text-[#fef3c7] text-[10px] font-pixel flex items-center gap-1.5 hover:bg-[#3b2c20]"
        >
          <Bug className={`w-3.5 h-3.5 ${errCount > 0 ? 'text-red-400' : 'text-emerald-400'}`} />
          <span>F3{errCount > 0 ? ` (${errCount})` : ''}</span>
        </button>
        <button
          onClick={() => diagnosticsStore.exportJson()}
          title="Export fresh stateless session logs as JSON"
          className="pixel-btn px-2.5 py-1.5 bg-[#d97706] text-[#1e140c] text-[10px] font-pixel flex items-center gap-1.5 hover:bg-[#f59e0b]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>LOGS</span>
        </button>
      </div>

      {/* F3 Live Diagnostics Panel */}
      {open && (
        <div
          className="fixed top-16 left-3 z-50 w-80 max-h-[75vh] flex flex-col bg-[#120d08]/95 text-[#fef3c7] border-[3px] border-[#d97706] shadow-[0_8px_0_rgba(0,0,0,0.45)] font-mono text-[11px] overflow-hidden"
          role="region"
          aria-label="Live Diagnostics Panel"
        >
          <div className="flex items-center justify-between px-3 py-2 bg-[#3b281a] border-b-2 border-[#d97706]">
            <span className="font-pixel text-[9px] text-[#fcd34d]">DIAGNOSTICS (F3)</span>
            <button onClick={() => setOpen(false)} aria-label="Close diagnostics">
              <X className="w-3.5 h-3.5 text-[#fef3c7]" />
            </button>
          </div>

          <div className="p-3 space-y-1.5 border-b border-[#5c3d22] text-[10px]">
            <div className="flex justify-between"><span className="text-[#d6b272]">FPS</span><span>{snap.fps}</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">Scene</span><span>{snap.scene}</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">Coords</span><span>{Math.round(snap.playerX)}, {Math.round(snap.playerY)}</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">Move</span><span>{snap.movementState} ({snap.direction})</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">Anim</span><span>{snap.animation}</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">Collision</span><span>{snap.collisionState}</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">NPCs</span><span>{snap.npcCount} — {snap.npcStates}</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">Target</span><span className="truncate max-w-[160px]">{snap.interactionTarget}</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">Overlay</span><span>{snap.activeOverlay}</span></div>
            <div className="flex justify-between"><span className="text-[#d6b272]">Assets</span><span>{snap.assetStatus}</span></div>
          </div>

          <div className="p-2 overflow-y-auto max-h-44 space-y-1 text-[10px]">
            {diagnosticsStore.logs.slice(0, 20).map((l, i) => (
              <div key={i} className="border-b border-[#2b2118] pb-1">
                <span className="text-[#9ca3af] mr-1">[{l.ts}]</span>
                <span className={l.level === 'error' || l.level === 'network' || l.level === 'asset' ? 'text-red-400 font-bold' : l.level === 'warn' ? 'text-amber-300' : 'text-emerald-300'}>
                  {l.level.toUpperCase()}
                </span>{' '}
                <span>{l.message}</span>
              </div>
            ))}
          </div>

          <button
            onClick={() => diagnosticsStore.exportJson()}
            className="pixel-btn m-2 py-1.5 bg-[#f59e0b] text-[#1e140c] font-pixel text-[9px] flex items-center justify-center gap-1.5"
          >
            <Download className="w-3 h-3" /> EXPORT SESSION JSON
          </button>
        </div>
      )}
    </>
  );
};
