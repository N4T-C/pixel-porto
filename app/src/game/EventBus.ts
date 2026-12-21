import { DistrictId } from '../data/portfolio';

export interface InteractablePayload {
  id: string;
  label: string;
  actionText: string;
  kind: 'building' | 'npc' | 'terminal' | 'sign';
  district?: DistrictId;
  projectId?: string;
  dialogue?: { speaker: string; title?: string; portrait?: string; lines: string[]; actionDistrict?: DistrictId };
  enterInterior?: DistrictId;
}

export interface MobileInputState {
  dx: number;
  dy: number;
}

type EventMap = {
  'load-progress': number;
  'game-ready': void;
  'interact-available': InteractablePayload | null;
  'open-panel': { district: DistrictId; projectId?: string };
  'open-dialogue': { speaker: string; title?: string; portrait?: string; lines: string[]; actionDistrict?: DistrictId };
  'scene-changed': { scene: 'world' | 'interior'; district?: DistrictId };
  'modal-state': boolean;
  'player-pos': { x: number; y: number; district: DistrictId };
  'teleport': DistrictId;
  'trigger-interact': void;
  'mobile-move': MobileInputState;
  'mobile-sprint': boolean;
  'set-night': boolean;
  'webgl-error': string;
};

type Listener<T> = (payload: T) => void;

class TypedEventBus {
  private listeners: Map<keyof EventMap, Set<Listener<unknown>>> = new Map();

  on<K extends keyof EventMap>(event: K, fn: Listener<EventMap[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(fn as Listener<unknown>);
    return () => this.off(event, fn);
  }

  off<K extends keyof EventMap>(event: K, fn: Listener<EventMap[K]>) {
    this.listeners.get(event)?.delete(fn as Listener<unknown>);
  }

  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]) {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((fn) => fn(payload));
  }
}

export const EventBus = new TypedEventBus();
