# RS_CURSOR export — AI Grade & Risk Predictor (VS Code)

Use these files in any React + Vite (or similar) project that already has **Tailwind**, **shadcn/ui** (Radix), **framer-motion**, **recharts**, and **lucide-react**.

## Files in this folder

| File | Purpose |
|------|---------|
| `RS_CURSOR_AiPredictor.tsx` | Full UI + `computeAiPrediction` logic. Copy to `src/components/shared/AiPredictor.tsx`. |
| `RS_CURSOR_index_css_snippet.css` | Font import + `.ai-grade-dashboard` / `.font-syne` — merge into `src/index.css`. |

## shadcn/ui paths expected

The component imports (adjust if your structure differs):

- `../ui/slider`
- `../ui/switch`
- `../ui/label`
- `../ui/card`
- `../ui/select`
- `../ui/utils` (`cn`)

## npm dependencies

```bash
npm i framer-motion recharts lucide-react
```

Plus your existing Radix/shadcn slider, switch, select, card, label.

## Use in a page

```tsx
import { AiPredictor } from './components/shared/AiPredictor';

export function Page() {
  return <AiPredictor />;
}
```

Optional: import only the engine:

```tsx
import { computeAiPrediction } from './components/shared/AiPredictor';
```

## Note

If you already have `AiPredictor.tsx` in the RiskTrack repo, this export is a **duplicate** of that file for sharing or backup; overwrite only if you intend to replace.
