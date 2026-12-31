import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { IN_BROWSER_MODELS } from '../dist-lib/index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '../dataset');

fs.mkdirSync(outDir, { recursive: true });

const updatedAt = new Date().toISOString();
const syncPath = path.resolve(__dirname, '../src/data/registry-sync.json');
let upstream = null;
if (fs.existsSync(syncPath)) {
  try {
    const sync = JSON.parse(fs.readFileSync(syncPath, 'utf8'));
    upstream = sync.upstream || null;
  } catch {
    // ignore malformed sync metadata
  }
}

const modalities = {};
const frameworks = {};
for (const m of IN_BROWSER_MODELS) {
  modalities[m.modality] = (modalities[m.modality] || 0) + 1;
  frameworks[m.framework] = (frameworks[m.framework] || 0) + 1;
}

const payload = {
  schemaVersion: 1,
  repo: 'gnumanth/browser-llm-models',
  sourceApp: 'https://h3manth.com/ai/browser-llm-fit/',
  sourceRepo: 'https://github.com/hemanth/browser-llm-fit',
  updatedAt,
  totalModels: IN_BROWSER_MODELS.length,
  modalities,
  frameworks,
  ...(upstream ? { upstream } : {}),
  models: IN_BROWSER_MODELS,
};

fs.writeFileSync(path.join(outDir, 'models.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8');
fs.writeFileSync(
  path.join(outDir, 'models.jsonl'),
  IN_BROWSER_MODELS.map((m) => JSON.stringify(m)).join('\n') + '\n',
  'utf8'
);

const modalityRows = Object.entries(modalities)
  .sort((a, b) => b[1] - a[1])
  .map(([k, v]) => `| ${k} | ${v} |`)
  .join('\n');

const frameworkRows = Object.entries(frameworks)
  .sort((a, b) => b[1] - a[1])
  .map(([k, v]) => `| ${k} | ${v} |`)
  .join('\n');

const readme = `---
license: mit
task_categories:
  - text-generation
  - feature-extraction
  - automatic-speech-recognition
tags:
  - browser-ai
  - webgpu
  - wasm
  - onnx
  - transformers.js
  - webllm
  - mediapipe
  - mobile-llm
pretty_name: Browser LLM Models
configs:
  - config_name: default
    data_files:
      - split: train
        path: models.jsonl
---

# Browser LLM Models

Evergreen machine-readable catalog of **${IN_BROWSER_MODELS.length} AI models** that run directly inside web browsers (WebGPU, WebAssembly SIMD, MediaPipe, Cactus WASM, Wllama, WebLLM, TensorFlow.js, and Chrome Built-in AI).

- Live compatibility tool: [h3manth.com/ai/browser-llm-fit](https://h3manth.com/ai/browser-llm-fit/)
- Source & weekly updater: [github.com/hemanth/browser-llm-fit](https://github.com/hemanth/browser-llm-fit)
- JSON endpoint: \`https://huggingface.co/datasets/gnumanth/browser-llm-models/resolve/main/models.json\`
- Last updated: \`${updatedAt}\`

## Breakdown by Modality

| Modality | Count |
|---|---|
${modalityRows}

## Breakdown by Runtime

| Framework | Count |
|---|---|
${frameworkRows}

## Usage

### Browser / JavaScript
\`\`\`js
const res = await fetch('https://huggingface.co/datasets/gnumanth/browser-llm-models/resolve/main/models.json');
const { models, updatedAt } = await res.json();
const mobileReady = models.filter((m) => !m.requiresWebGPU && m.downloadSizeMB <= 350);
\`\`\`

### Python (\`datasets\`)
\`\`\`python
from datasets import load_dataset
ds = load_dataset("gnumanth/browser-llm-models", split="train")
\`\`\`
`;

fs.writeFileSync(path.join(outDir, 'README.md'), readme, 'utf8');
console.log(`Exported ${IN_BROWSER_MODELS.length} models to ${outDir}`);
