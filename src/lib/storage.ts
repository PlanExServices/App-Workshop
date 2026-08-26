import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SavedBlueprint } from './domain/types';
import { ensureCurrentSummary } from './domain/blueprint';

/**
 * On-device blueprint storage. No network, no accounts.
 * If the platform storage is unavailable (e.g. a sandboxed preview window where
 * localStorage is blocked), fall back to in-memory storage so the app keeps
 * working — honestly labeled as preview mode by callers via isMemoryOnly().
 */

const KEY = 'app-workshop.blueprints.v1';
const MAX_SAVED = 50;

let memoryOnly = false;
let memory: SavedBlueprint[] = [];

async function readAll(): Promise<SavedBlueprint[]> {
  if (memoryOnly) return memory;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(parsed)) throw new Error('unexpected storage shape');
    // Migrate records saved by older app versions (missing newer summary fields).
    return (parsed as SavedBlueprint[]).map(ensureCurrentSummary);
  } catch {
    memoryOnly = true;
    return memory;
  }
}

async function writeAll(list: SavedBlueprint[]): Promise<void> {
  if (memoryOnly) {
    memory = list;
    return;
  }
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    memoryOnly = true;
    memory = list;
  }
}

export async function listBlueprints(): Promise<SavedBlueprint[]> {
  return readAll();
}

export async function getBlueprint(id: string): Promise<SavedBlueprint | null> {
  const all = await readAll();
  return all.find((b) => b.id === id) ?? null;
}

export async function saveBlueprint(bp: SavedBlueprint): Promise<void> {
  const all = await readAll();
  const next = [bp, ...all.filter((b) => b.id !== bp.id)].slice(0, MAX_SAVED);
  await writeAll(next);
}

export async function deleteBlueprint(id: string): Promise<void> {
  await writeAll((await readAll()).filter((b) => b.id !== id));
}

export function isMemoryOnly(): boolean {
  return memoryOnly;
}
