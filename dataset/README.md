---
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

Evergreen machine-readable catalog of **75 AI models** that run directly inside web browsers (WebGPU, WebAssembly SIMD, MediaPipe, Cactus WASM, Wllama, WebLLM, TensorFlow.js, and Chrome Built-in AI).

- Live compatibility tool: [h3manth.com/ai/browser-llm-fit](https://h3manth.com/ai/browser-llm-fit/)
- Source & weekly updater: [github.com/hemanth/browser-llm-fit](https://github.com/hemanth/browser-llm-fit)
- JSON endpoint: `https://huggingface.co/datasets/gnumanth/browser-llm-models/resolve/main/models.json`
- Last updated: `2026-12-31T07:27:27.531Z`

## Breakdown by Modality

| Modality | Count |
|---|---|
| LLM / Text | 36 |
| Embeddings | 11 |
| Audio / Speech | 11 |
| Vision & Multimodal | 11 |
| Image Generation | 3 |
| NLP & Classification | 3 |

## Breakdown by Runtime

| Framework | Count |
|---|---|
| Transformers.js | 46 |
| WebLLM | 17 |
| MediaPipe | 4 |
| Wllama | 3 |
| TensorFlow.js | 2 |
| Chrome Built-in AI | 1 |
| Cactus | 1 |
| Native WASM | 1 |

## Usage

### Browser / JavaScript
```js
const res = await fetch('https://huggingface.co/datasets/gnumanth/browser-llm-models/resolve/main/models.json');
const { models, updatedAt } = await res.json();
const mobileReady = models.filter((m) => !m.requiresWebGPU && m.downloadSizeMB <= 350);
```

### Python (`datasets`)
```python
from datasets import load_dataset
ds = load_dataset("gnumanth/browser-llm-models", split="train")
```
