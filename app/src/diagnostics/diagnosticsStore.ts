// REMOVABLE DIAGNOSTICS MODULE (Stateless per session — resets cleanly every page launch).
// To remove later: delete `src/diagnostics/` and the tiny hook lines in `src/App.tsx` / `src/main.tsx`.

export interface DiagLogEntry {
  ts: string;
  level: 'error' | 'warn' | 'network' | 'asset' | 'phaser' | 'react' | 'info';
  message: string;
  detail?: string;
}

export interface GameSnapshot {
  fps: number;
  scene: string;
  playerX: number;
  playerY: number;
  movementState: 'idle' | 'walking' | 'sprinting' | 'locked';
  animation: string;
  direction: string;
  collisionState: string;
  npcCount: number;
  npcStates: string;
  interactionTarget: string;
  activeOverlay: string;
  assetStatus: string;
}

const MAX_LOGS = 200;

class DiagnosticsStore {
  readonly sessionStartedAt = new Date().toISOString();
  logs: DiagLogEntry[] = [];
  snapshot: GameSnapshot = {
    fps: 0,
    scene: 'BootScene',
    playerX: 0,
    playerY: 0,
    movementState: 'idle',
    animation: '-',
    direction: 'down',
    collisionState: 'clear',
    npcCount: 0,
    npcStates: '-',
    interactionTarget: 'none',
    activeOverlay: 'none',
    assetStatus: 'loading',
  };
  private listeners = new Set<() => void>();
  private installed = false;

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  add(level: DiagLogEntry['level'], message: string, detail?: string) {
    this.logs.unshift({
      ts: new Date().toISOString().slice(11, 23),
      level,
      message,
      detail,
    });
    if (this.logs.length > MAX_LOGS) this.logs.length = MAX_LOGS;
    this.notify();
  }

  updateSnapshot(partial: Partial<GameSnapshot>) {
    this.snapshot = { ...this.snapshot, ...partial };
    this.notify();
  }

  installGlobalHooks() {
    if (this.installed || typeof window === 'undefined') return;
    this.installed = true;
    this.add('info', 'Fresh stateless diagnostics session started');

    const origError = console.error.bind(console);
    const origWarn = console.warn.bind(console);

    console.error = (...args: unknown[]) => {
      this.add('error', args.map(String).join(' '));
      origError(...args);
    };
    console.warn = (...args: unknown[]) => {
      this.add('warn', args.map(String).join(' '));
      origWarn(...args);
    };

    window.addEventListener('error', (event) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'IMG' || target.tagName === 'AUDIO' || target.tagName === 'SCRIPT')) {
        const src = (target as HTMLImageElement).src || (target as HTMLScriptElement).src || target.tagName;
        this.add('asset', `Failed to load ${target.tagName.toLowerCase()}`, src);
      } else if (event.message) {
        this.add('error', event.message, `${event.filename}:${event.lineno}`);
      }
    }, true);

    window.addEventListener('unhandledrejection', (event) => {
      this.add('error', 'Unhandled promise rejection', String(event.reason));
    });

    // Capture failed fetch requests / HTTP >= 400
    const origFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      try {
        const res = await origFetch(input, init);
        if (res.status >= 400) {
          this.add('network', `HTTP ${res.status}`, url);
        }
        return res;
      } catch (err) {
        this.add('network', 'Fetch failed', `${url} — ${String(err)}`);
        throw err;
      }
    };

    // Expose read-only snapshot for Playwright automated QA tests
    (window as unknown as { __NAT_WORLD_DIAG__?: () => object }).__NAT_WORLD_DIAG__ = () =>
      this.buildReport();
  }

  buildReport() {
    return {
      app: 'NAT-WORLD',
      sessionStartedAt: this.sessionStartedAt,
      exportedAt: new Date().toISOString(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      viewport:
        typeof window !== 'undefined'
          ? { width: window.innerWidth, height: window.innerHeight }
          : null,
      snapshot: this.snapshot,
      summary: {
        totalLogs: this.logs.length,
        errors: this.logs.filter((l) => l.level === 'error' || l.level === 'react' || l.level === 'phaser').length,
        warnings: this.logs.filter((l) => l.level === 'warn').length,
        networkOrAssetFailures: this.logs.filter((l) => l.level === 'network' || l.level === 'asset').length,
      },
      logs: this.logs,
    };
  }

  exportJson() {
    const report = this.buildReport();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const a = document.createElement('a');
    a.href = url;
    a.download = `nat-world-diagnostics-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.add('info', 'Exported diagnostics JSON report');
  }
}

export const diagnosticsStore = new DiagnosticsStore();
