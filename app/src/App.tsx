import { useEffect, useRef, useState } from 'react';
import {
  Map,
  Volume2,
  VolumeX,
  Music,
  Moon,
  Sun,
  LayoutList,
  Compass,
  X,
  Play,
} from 'lucide-react';
import { DISTRICTS, DistrictId, PROFILE } from './data/portfolio';
import { createNatWorldGame } from './game/createGame';
import { EventBus, InteractablePayload } from './game/EventBus';
import { soundEngine } from './audio/soundEngine';
import { DistrictPanel } from './components/DistrictPanel';
import { DialogueBox } from './components/DialogueBox';
import { MobileControls } from './components/MobileControls';
import { PortfolioFallback } from './components/PortfolioFallback';
import { DiagnosticsOverlay } from './diagnostics/DiagnosticsOverlay';

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [gameReady, setGameReady] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => {
    try {
      return localStorage.getItem('natworld_welcome_seen') !== '1';
    } catch {
      return true;
    }
  });
  const [portfolioMode, setPortfolioMode] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [currentDistrict, setCurrentDistrict] = useState<DistrictId>('home');
  const [sceneMode, setSceneMode] = useState<'world' | 'interior'>('world');
  const [interactable, setInteractable] = useState<InteractablePayload | null>(null);

  const [openPanel, setOpenPanel] = useState<{ district: DistrictId; projectId?: string } | null>(null);
  const [dialogue, setDialogue] = useState<{
    speaker: string;
    title?: string;
    portrait?: string;
    lines: string[];
    actionDistrict?: DistrictId;
  } | null>(null);
  const [showMap, setShowMap] = useState(false);

  const [sfxOn, setSfxOn] = useState(() => localStorage.getItem('natworld_sfx') !== '0');
  const [musicOn, setMusicOn] = useState(() => localStorage.getItem('natworld_music') === '1');
  const [isNight, setIsNight] = useState(false);

  // Lock Phaser movement when any overlay is open
  useEffect(() => {
    const anyModal = Boolean(openPanel || dialogue || showMap || showWelcome || portfolioMode);
    EventBus.emit('modal-state', anyModal);
  }, [openPanel, dialogue, showMap, showWelcome, portfolioMode]);

  useEffect(() => {
    soundEngine.setSfxEnabled(sfxOn);
    try {
      localStorage.setItem('natworld_sfx', sfxOn ? '1' : '0');
    } catch {}
  }, [sfxOn]);

  useEffect(() => {
    soundEngine.setMusicEnabled(musicOn);
    try {
      localStorage.setItem('natworld_music', musicOn ? '1' : '0');
    } catch {}
  }, [musicOn]);

  useEffect(() => {
    EventBus.emit('set-night', isNight);
    try {
      localStorage.setItem('natworld_night', isNight ? '1' : '0');
    } catch {}
  }, [isNight]);

  // Mount Phaser game
  useEffect(() => {
    if (portfolioMode || webglError || !containerRef.current) return;

    const unsubs = [
      EventBus.on('load-progress', (p) => setProgress(p)),
      EventBus.on('game-ready', () => {
        setGameReady(true);
        EventBus.emit('set-night', isNight);
      }),
      EventBus.on('interact-available', (item) => setInteractable(item)),
      EventBus.on('open-panel', (payload) => {
        setDialogue(null);
        setShowMap(false);
        setOpenPanel(payload);
      }),
      EventBus.on('open-dialogue', (d) => {
        setOpenPanel(null);
        setShowMap(false);
        setDialogue(d);
      }),
      EventBus.on('scene-changed', (info) => {
        setSceneMode(info.scene);
        if (info.district) setCurrentDistrict(info.district);
      }),
      EventBus.on('player-pos', (pos) => setCurrentDistrict(pos.district)),
      EventBus.on('webgl-error', (err) => setWebglError(err)),
    ];

    const game = createNatWorldGame(containerRef.current);

    return () => {
      unsubs.forEach((u) => u());
      game?.destroy(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioMode, webglError]);

  const dismissWelcome = () => {
    setShowWelcome(false);
    try {
      localStorage.setItem('natworld_welcome_seen', '1');
    } catch {}
  };

  if (portfolioMode || webglError) {
    return (
      <PortfolioFallback
        webglError={webglError}
        onEnterWorld={webglError ? undefined : () => setPortfolioMode(false)}
      />
    );
  }

  const activeDistrictInfo = DISTRICTS.find((d) => d.id === currentDistrict) ?? DISTRICTS[0];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0d1117]">
      {/* Phaser Canvas Host */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Top HUD Bar — lively themed pixel-RPG buttons */}
      <header className="fixed top-3 inset-x-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => setOpenPanel({ district: 'home' })}
            className="pixel-btn px-3 py-2 bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1e140c] flex items-center gap-2"
          >
            <span className="w-2.5 h-2.5 bg-[#fef3c7] border-2 border-[#1e140c]" />
            <span className="font-pixel text-[10px] sm:text-xs">NAT-WORLD</span>
          </button>

          <div
            className="hidden md:flex items-center gap-2 pixel-btn px-3 py-2 text-xs text-[#1e140c]"
            style={{ backgroundColor: activeDistrictInfo.color }}
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="font-extrabold">{activeDistrictInfo.name}</span>
            {sceneMode === 'interior' && (
              <span className="text-[9px] font-pixel px-1.5 py-0.5 bg-[#1e140c] text-[#fef3c7]">
                IN
              </span>
            )}
          </div>
        </div>

        <nav className="flex items-center gap-1.5 pointer-events-auto" aria-label="World controls">
          <button
            onClick={() => setShowMap((v) => !v)}
            title="Quick Travel Map"
            aria-label="Open quick travel map"
            className="pixel-btn px-2.5 py-2 text-xs font-extrabold bg-[#10b981] hover:bg-[#34d399] text-[#052e16] flex items-center gap-1.5"
          >
            <Map className="w-4 h-4" />
            <span className="hidden sm:inline font-pixel text-[9px]">MAP</span>
          </button>

          <button
            onClick={() => setPortfolioMode(true)}
            title="Open Portfolio & Resume"
            aria-label="Open conventional portfolio view"
            className="pixel-btn px-3 py-2 text-xs font-extrabold bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#0c2d48] flex items-center gap-1.5"
            style={{ borderColor: '#facc15', boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.55), inset 0 -3px 0 #0284c7, 0 3px 0 #1e140c' }}
          >
            <LayoutList className="w-4 h-4" />
            <span className="hidden sm:inline font-pixel text-[9px] text-[#0c2d48]">PORTFOLIO</span>
          </button>

          <button
            onClick={() => setIsNight((v) => !v)}
            title={isNight ? 'Switch to Day' : 'Switch to Night'}
            aria-label="Toggle day or night atmosphere"
            className={`pixel-btn p-2 ${
              isNight
                ? 'bg-[#6366f1] hover:bg-[#818cf8] text-[#fef08a]'
                : 'bg-[#facc15] hover:bg-[#fde047] text-[#1e140c]'
            }`}
          >
            {isNight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setSfxOn((v) => !v)}
            title={sfxOn ? 'Mute SFX' : 'Enable SFX'}
            aria-label="Toggle sound effects"
            className={`pixel-btn p-2 ${
              sfxOn
                ? 'bg-[#a3e635] hover:bg-[#bef264] text-[#1a2e05]'
                : 'bg-[#94a3b8] hover:bg-[#cbd5e1] text-[#1e293b]'
            }`}
          >
            {sfxOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setMusicOn((v) => !v)}
            title={musicOn ? 'Mute Music' : 'Play Music'}
            aria-label="Toggle background music"
            className={`pixel-btn p-2 ${
              musicOn
                ? 'bg-[#e879f9] hover:bg-[#f0abfc] text-[#2e1065]'
                : 'bg-[#fb923c] hover:bg-[#fdba74] text-[#431407]'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>
        </nav>
      </header>

      {/* Desktop Proximity Interaction Prompt */}
      {interactable && !openPanel && !dialogue && !showMap && !showWelcome && (
        <div className="hidden sm:flex fixed bottom-6 left-1/2 -translate-x-1/2 z-20">
          <button
            onClick={() => EventBus.emit('trigger-interact', undefined)}
            className="pixel-panel rounded-full px-5 py-2.5 flex items-center gap-3 border-teal-400/70 hover:scale-105 transition"
          >
            <span className="w-6 h-6 rounded bg-teal-400 text-slate-950 font-pixel text-[10px] flex items-center justify-center">
              E
            </span>
            <span className="text-xs font-semibold text-white">
              {interactable.actionText}:{' '}
              <span className="text-teal-300">{interactable.label}</span>
            </span>
          </button>
        </div>
      )}

      {/* Compact Pixel Keycap Controls Bar (Desktop) */}
      {!interactable && !openPanel && !dialogue && !showMap && !showWelcome && (
        <div className="hidden sm:flex fixed bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="flex items-center gap-3 px-3 py-1.5 bg-[#fef3c7] border-[3px] border-[#2b1d12] shadow-[0_3px_0_rgba(0,0,0,0.4)] text-[10px] font-mono font-bold text-[#292524]">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#f59e0b] text-[#1e140c] border-2 border-[#2b1d12] font-pixel text-[8px]">WASD</kbd>
              Walk
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#fb923c] text-[#1e140c] border-2 border-[#2b1d12] font-pixel text-[8px]">SHIFT</kbd>
              Run
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#10b981] text-[#052e16] border-2 border-[#2b1d12] font-pixel text-[8px]">E</kbd>
              Interact
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#38bdf8] text-[#0c2d48] border-2 border-[#2b1d12] font-pixel text-[8px]">ESC</kbd>
              Close
            </span>
          </div>
        </div>
      )}

      {/* Mobile Touch Controls */}
      {!openPanel && !dialogue && !showMap && !showWelcome && (
        <MobileControls
          hasInteractable={Boolean(interactable)}
          interactLabel={interactable?.label}
        />
      )}

      {/* Loading Overlay */}
      {!gameReady && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d1117] gap-5 p-6">
          <img
            src="/assets/characters/nat-sprite-source.gif"
            alt="Loading NAT-WORLD"
            className="w-20 h-20 object-contain"
            style={{ imageRendering: 'pixelated' }}
          />
          <div className="text-center">
            <h1 className="font-pixel text-lg sm:text-xl text-amber-300">NAT-WORLD</h1>
            <p className="text-xs text-slate-400 mt-2 font-mono">
              Loading pixel universe... {progress}%
            </p>
          </div>
          <div className="w-60 h-2.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-teal-400 transition-all duration-150"
              style={{ width: `${Math.max(10, progress)}%` }}
            />
          </div>
        </div>
      )}

      {/* Welcome / Tutorial Overlay */}
      {gameReady && showWelcome && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to NAT-WORLD"
        >
          <div className="pixel-window w-full max-w-lg p-6 text-center space-y-5">
            <img
              src="/assets/characters/nat-sprite-source.gif"
              alt="NAT Character"
              className="w-20 h-20 object-contain mx-auto"
              style={{ imageRendering: 'pixelated' }}
            />
            <div>
              <p className="font-pixel text-[10px] text-[#0f766e] mb-2">WELCOME TO</p>
              <h2 className="font-pixel text-xl sm:text-2xl text-[#9a3412]">NAT-WORLD</h2>
              <p className="text-sm text-[#292524] mt-3 leading-relaxed font-medium">
                Explore {PROFILE.name}&apos;s interactive 2D pixel universe — walk between 7 districts,
                enter furnished interiors, meet NPCs, and discover verified projects.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-[#292524] pixel-card p-3">
              <div>
                <p className="text-[#9a3412] font-bold">WASD / SHIFT</p>
                <p className="text-[#57534e] mt-0.5">Walk / Run</p>
              </div>
              <div>
                <p className="text-[#0f766e] font-bold">E / Click</p>
                <p className="text-[#57534e] mt-0.5">Interact</p>
              </div>
              <div>
                <p className="text-[#78350f] font-bold">Esc</p>
                <p className="text-[#57534e] mt-0.5">Close Panel</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                onClick={dismissWelcome}
                className="pixel-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#f59e0b] text-[#1e140c] font-bold text-sm hover:bg-[#fbbf24]"
              >
                <Play className="w-4 h-4 fill-current" /> Explore World
              </button>
              <button
                onClick={() => {
                  dismissWelcome();
                  setPortfolioMode(true);
                }}
                className="pixel-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#3b281a] text-[#fef3c7] font-semibold text-sm hover:bg-[#5c3d22]"
              >
                <LayoutList className="w-4 h-4" /> View Portfolio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Travel Map Modal */}
      {showMap && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Travel Map"
          onClick={() => setShowMap(false)}
        >
          <div
            className="pixel-window w-full max-w-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#3b281a] border-b-4 border-[#1e140c]">
              <h3 className="font-pixel text-xs sm:text-sm text-[#fef3c7]">QUICK TRAVEL &amp; MAP</h3>
              <button
                onClick={() => setShowMap(false)}
                aria-label="Close map"
                className="pixel-btn p-1.5 bg-[#b91c1c] text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[75vh] overflow-y-auto">
              {DISTRICTS.map((d) => (
                <div
                  key={d.id}
                  className="pixel-card p-3 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <p className="font-extrabold text-sm text-[#1e140c] flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 border-2 border-[#1e140c] shrink-0"
                        style={{ backgroundColor: d.color }}
                      />
                      {d.name}
                    </p>
                    <p className="text-[11px] text-[#57534e] mt-1 font-medium">{d.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowMap(false);
                        EventBus.emit('teleport', d.id);
                      }}
                      className="pixel-btn flex-1 text-[11px] font-bold py-1.5 bg-[#e7dcc0] hover:bg-[#d6c18a] text-[#1e140c]"
                    >
                      Walk Here
                    </button>
                    <button
                      onClick={() => {
                        setShowMap(false);
                        setOpenPanel({ district: d.id });
                      }}
                      className="pixel-btn flex-1 text-[11px] font-bold py-1.5 text-[#1e140c]"
                      style={{ backgroundColor: d.color }}
                    >
                      Open Info
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* District Info Panel */}
      {openPanel && (
        <DistrictPanel
          district={openPanel.district}
          initialProjectId={openPanel.projectId}
          onClose={() => {
            soundEngine.playClose();
            setOpenPanel(null);
          }}
        />
      )}

      {/* NPC / Sign Dialogue Box */}
      {dialogue && (
        <DialogueBox
          speaker={dialogue.speaker}
          title={dialogue.title}
          portrait={dialogue.portrait}
          lines={dialogue.lines}
          actionDistrict={dialogue.actionDistrict}
          onClose={() => {
            soundEngine.playClose();
            setDialogue(null);
          }}
          onOpenDistrict={(district) => setOpenPanel({ district })}
        />
      )}

      {/* Removable dev-only F3 diagnostics HUD & pixel Export Logs button */}
      <DiagnosticsOverlay
        activeOverlay={
          openPanel
            ? `panel:${openPanel.district}`
            : dialogue
            ? `dialogue:${dialogue.speaker}`
            : showMap
            ? 'map'
            : showWelcome
            ? 'welcome'
            : 'none'
        }
      />
    </div>
  );
}

export default App;
