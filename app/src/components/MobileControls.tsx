import React, { useRef, useState } from 'react';
import { EventBus } from '../game/EventBus';

interface Props {
  hasInteractable: boolean;
  interactLabel?: string;
}

export const MobileControls: React.FC<Props> = ({ hasInteractable, interactLabel }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [sprintOn, setSprintOn] = useState(false);
  const maxR = 34;

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    EventBus.emit('mobile-move', { dx: dx / maxR, dy: dy / maxR });
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    EventBus.emit('mobile-move', { dx: 0, dy: 0 });
  };

  const toggleSprint = () => {
    const next = !sprintOn;
    setSprintOn(next);
    EventBus.emit('mobile-sprint', next);
  };

  return (
    <div className="fixed inset-x-0 bottom-5 px-5 flex items-end justify-between pointer-events-none z-20 sm:hidden">
      {/* Virtual Joystick */}
      <div
        ref={baseRef}
        className="w-24 h-24 rounded-full bg-slate-900/65 border-2 border-slate-500/75 relative flex items-center justify-center pointer-events-auto touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) updateStick(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) updateStick(t.clientX, t.clientY);
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
        aria-label="Movement joystick"
      >
        <div
          className="w-10 h-10 rounded-full bg-amber-400/95 border-2 border-white shadow-lg"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Sprint + Interact Buttons */}
      <div className="flex items-end gap-2.5 pointer-events-auto">
        <button
          type="button"
          onClick={toggleSprint}
          aria-pressed={sprintOn}
          aria-label="Toggle sprint"
          className={`w-16 h-16 rounded-full font-pixel text-[9px] border-2 shadow-lg transition flex flex-col items-center justify-center ${
            sprintOn
              ? 'bg-amber-400 text-slate-950 border-white scale-105'
              : 'bg-slate-900/65 text-amber-200 border-amber-400/50'
          }`}
        >
          <span>{sprintOn ? 'ON' : 'RUN'}</span>
          <span className="font-sans text-[8px] font-bold mt-0.5 uppercase">Sprint</span>
        </button>

        <button
          type="button"
          onClick={() => EventBus.emit('trigger-interact', undefined)}
          disabled={!hasInteractable}
          aria-label={interactLabel ? `Interact with ${interactLabel}` : 'Interact'}
          className={`w-20 h-20 rounded-full font-pixel text-[11px] border-2 shadow-lg transition flex flex-col items-center justify-center ${
            hasInteractable
              ? 'bg-teal-400 text-slate-950 border-white active:scale-95'
              : 'bg-slate-900/50 text-slate-500 border-slate-700'
          }`}
        >
          <span>E</span>
          <span className="font-sans text-[9px] font-bold mt-0.5 uppercase">Action</span>
        </button>
      </div>
    </div>
  );
};
