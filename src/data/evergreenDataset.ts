import { IN_BROWSER_MODELS } from './modelsData.js';
import type { InBrowserModel } from '../types/model.js';

export const HF_DATASET_REPO = 'gnumanth/browser-llm-models';
export const HF_DATASET_URL = `https://huggingface.co/datasets/${HF_DATASET_REPO}`;
export const HF_DATASET_JSON_URL = `${HF_DATASET_URL}/resolve/main/models.json`;

export interface EvergreenDatasetPayload {
  schemaVersion?: number;
  updatedAt?: string;
  totalModels?: number;
  models: InBrowserModel[];
}

export interface EvergreenFetchResult {
  models: InBrowserModel[];
  updatedAt: string | null;
  source: 'hf' | 'bundled';
}

function isValidModelEntry(entry: unknown): entry is InBrowserModel {
  if (!entry || typeof entry !== 'object') return false;
  const m = entry as Partial<InBrowserModel>;
  return (
    typeof m.id === 'string' &&
    typeof m.name === 'string' &&
    typeof m.modality === 'string' &&
    typeof m.framework === 'string' &&
    typeof m.downloadSizeMB === 'number' &&
    typeof m.minRamGB === 'number' &&
    typeof m.requiresWebGPU === 'boolean' &&
    Boolean(m.codeSnippet && typeof m.codeSnippet.code === 'string')
  );
}

export async function fetchEvergreenModels(
  fallback: InBrowserModel[] = IN_BROWSER_MODELS,
  timeoutMs = 5000
): Promise<EvergreenFetchResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(HF_DATASET_JSON_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = (await res.json()) as Partial<EvergreenDatasetPayload>;
    if (!Array.isArray(payload?.models) || payload.models.length === 0) {
      throw new Error('Dataset payload missing models array');
    }
    const valid = payload.models.filter(isValidModelEntry);
    if (valid.length === 0) {
      throw new Error('No valid model entries in dataset payload');
    }
    return {
      models: valid,
      updatedAt: typeof payload.updatedAt === 'string' ? payload.updatedAt : null,
      source: 'hf',
    };
  } catch {
    return {
      models: fallback,
      updatedAt: null,
      source: 'bundled',
    };
  } finally {
    clearTimeout(timer);
  }
}
