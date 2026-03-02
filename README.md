# TCSIA — Tu's Custom Self-Improvement App

A personal weight and macro tracking dashboard, built to evolve into a comprehensive self-improvement toolkit.

## Design Choices

| Category | Choice | Details |
|---|---|---|
| **Tech Stack** | Next.js + React | Modern web app accessible from any browser |
| **Visual Theme** | Warm & Earthy | Soft warm tones (beige, terracotta, sage green), rounded corners, cozy feel |
| **Dashboard Style** | Bento Grid | Mixed-size cards in an asymmetric grid layout |
| **Charts & Visualization** | Full Analytics Dashboard | Multiple chart types, comparative views, detailed breakdowns |
| **Data Storage** | Local-first + Optional Sync | JSON storage locally, with optional cloud backup planned for later |
| **Macro Tracking** | Manual Entry + Food Search | Type macros manually or search the OpenFoodFacts database; meal templates planned for later |
| **Weight Tracking** | Smart Trending | Daily log with 7-day moving average; goal tracking planned for later |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- **Weight Tracking** — Log daily weight, visualize with trend line + 7-day moving average
- **Macro Tracking** — Log meals manually or search foods via OpenFoodFacts
- **Bento Dashboard** — Current weight, weight stats, macro donut, calorie trend, macro timeline, recent entries
- **Local Storage** — All data saved to `data/tcsia.json` on your machine
