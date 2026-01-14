# Smart Crop

<p align="center">
  <a href="https://fal.ai">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/fal-logo-light.svg">
      <source media="(prefers-color-scheme: light)" srcset="./assets/fal-logo-dark.svg">
      <img alt="fal.ai" src="./assets/fal-logo-dark.svg" width="120">
    </picture>
  </a>
</p>

<p align="center">
  <strong>AI-powered image cropping that keeps the important parts in focus</strong><br>
  Powered by <a href="https://fal.ai">fal.ai</a>
</p>

---

## Overview

Smart Crop uses AI to detect the focal point of any image and automatically crops it to your desired aspect ratio while keeping the important content centered.

## How it Works

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Upload Image   │────▶│     fal.ai      │────▶│   Moondream3    │────▶│  Coordinates    │
└─────────────────┘     └─────────────────┘     │   Point API     │     │   (x, y)        │
                                                └─────────────────┘     └────────┬────────┘
                                                                                 │
                                                                                 ▼
                                                                        ┌─────────────────┐
                                                                        │  Crop Calc +    │
                                                                        │  Output Image   │
                                                                        └─────────────────┘
```

## Model

| Model | Purpose |
|-------|---------|
| `fal-ai/moondream3-preview/point` | Focal point detection |

## Setup

```bash
npm install
npm run dev
```

Get your API key at [fal.ai/dashboard/keys](https://fal.ai/dashboard/keys) and enter it when prompted.

## License

MIT
