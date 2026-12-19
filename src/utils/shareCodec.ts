import { Rating, VALID_CHOCOLATE_IDS } from '../data/chocolates';

export interface ChoicesState {
  ratings: Record<string, Rating>;
  notes: Record<string, string>;
}

interface SharePayloadV1 {
  l: string[];
  m: string[];
  h: string[];
  n?: Record<string, string>;
}

export interface RouteState {
  mode: 'rate' | 'results' | 'edit';
  encoded: string | null;
  state: ChoicesState;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const b64 = padded + '='.repeat(padLen);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeChoices(state: ChoicesState): string {
  const payload: SharePayloadV1 = { l: [], m: [], h: [] };
  for (const [id, rating] of Object.entries(state.ratings)) {
    if (!VALID_CHOCOLATE_IDS.has(id)) continue;
    if (rating === 'love') payload.l.push(id);
    else if (rating === 'meh') payload.m.push(id);
    else if (rating === 'hate') payload.h.push(id);
  }

  const trimmedNotes: Record<string, string> = {};
  for (const [id, rawNote] of Object.entries(state.notes)) {
    const note = rawNote.trim();
    if (note && VALID_CHOCOLATE_IDS.has(id) && state.ratings[id]) {
      trimmedNotes[id] = note.slice(0, 140);
    }
  }
  if (Object.keys(trimmedNotes).length > 0) {
    payload.n = trimmedNotes;
  }

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeChoices(encoded: string): ChoicesState | null {
  if (!encoded || encoded.length > 16000) return null;
  try {
    const bytes = base64UrlToBytes(encoded.trim());
    const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed = JSON.parse(json) as Partial<SharePayloadV1>;
    if (!parsed || typeof parsed !== 'object') return null;

    const ratings: Record<string, Rating> = {};
    const assignList = (list: unknown, rating: Rating) => {
      if (!Array.isArray(list)) return;
      for (const item of list) {
        if (typeof item === 'string' && VALID_CHOCOLATE_IDS.has(item)) {
          ratings[item] = rating;
        }
      }
    };

    assignList(parsed.l, 'love');
    assignList(parsed.m, 'meh');
    assignList(parsed.h, 'hate');

    const notes: Record<string, string> = {};
    if (parsed.n && typeof parsed.n === 'object') {
      for (const [id, val] of Object.entries(parsed.n)) {
        if (typeof val === 'string' && VALID_CHOCOLATE_IDS.has(id) && ratings[id]) {
          const trimmed = val.trim().slice(0, 140);
          if (trimmed) notes[id] = trimmed;
        }
      }
    }

    return { ratings, notes };
  } catch {
    return null;
  }
}

export function readRouteFromUrl(): RouteState {
  try {
    const params = new URLSearchParams(window.location.search);

    const editParam = params.get('edit');
    if (editParam) {
      const decoded = decodeChoices(editParam);
      if (decoded) {
        return { mode: 'edit', encoded: editParam, state: decoded };
      }
    }

    let encoded = params.get('c');
    if (!encoded && window.location.hash) {
      const hashStr = window.location.hash.replace(/^#/, '');
      if (hashStr.startsWith('c=')) {
        encoded = decodeURIComponent(hashStr.slice(2));
      } else {
        const hashParams = new URLSearchParams(hashStr);
        encoded = hashParams.get('c');
      }
    }
    if (encoded) {
      const decoded = decodeChoices(encoded);
      if (decoded) {
        return { mode: 'results', encoded, state: decoded };
      }
    }
  } catch {
    // ignore malformed URL
  }
  return { mode: 'rate', encoded: null, state: { ratings: {}, notes: {} } };
}

export function buildShareUrl(state: ChoicesState): string {
  const encoded = encodeChoices(state);
  const url = new URL(window.location.href);
  url.hash = '';
  url.search = '';
  url.searchParams.set('c', encoded);
  return url.toString();
}

export function buildEditUrl(state: ChoicesState): string {
  const encoded = encodeChoices(state);
  const url = new URL(window.location.href);
  url.hash = '';
  url.search = '';
  url.searchParams.set('edit', encoded);
  return url.toString();
}

export function getBaseUrl(): string {
  const url = new URL(window.location.href);
  url.hash = '';
  url.search = '';
  return url.toString();
}
