# Luna 🌙

A private, local-first period tracking app built with React + TypeScript.

**Your data never leaves your device.** Everything is stored in your browser's `localStorage` — no account, no server, no tracking.

## Features

- Log period days with flow level (spotting / light / medium / heavy)
- Track daily mood and symptoms
- Cycle day ring with live progress
- Predictions: next period date, fertile window, and ovulation estimate
- Month calendar with color-coded period, predicted, and fertile days
- Cycle history with period and cycle length per cycle

## Getting started

```bash
git clone https://github.com/ashley-matthews/luna.git
cd luna
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

## Building for production

```bash
npm run build
```

Serve the `dist/` folder with any static file server (e.g. `npx serve dist`).

## Privacy

All data is stored locally in your browser via `localStorage` under the key `period-tracker-data-v1`. Clearing your browser data will erase it. No data is ever sent to a server.

## Tech stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Google Fonts)
- `localStorage` for persistence — no backend required

## License

MIT — see [LICENSE](LICENSE).
