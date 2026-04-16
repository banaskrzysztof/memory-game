# Memory Game

A card-matching memory game built with Next.js 16, React 19, TypeScript, and Tailwind CSS.
The game supports multiple difficulty levels, tracks moves and time, and includes streak detection.

## Features

- Three difficulty levels: Easy, Medium, Hard
- Move counter, elapsed time, and matched pairs display
- Streak detection with animated highlight
- Mute / unmute sound
- Pause and resume the game
- Fully tested with Jest and React Testing Library

## Tech Stack

- [Next.js 16](https://nextjs.org/)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind](https://tailwindcss.com/)
- [Jest 29](https://jestjs.io/) + [Testing Library](https://testing-library.com/)

## Data Source

Skin data is fetched from the [ByMykel/CSGO-API](https://github.com/ByMykel/CSGO-API) — an unofficial,
open-source JSON API for Counter-Strike 2. It provides weapon skins with names, images, and rarity data,
parsed from the game files.

## Prerequisites

- Node.js >= 20
- npm >= 10

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/memory-game.git
cd memory-game
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env .env.local
```

Open `.env.local` and fill in the required values:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_CS2_API_URL=https://bymykel.github.io/CSGO-API/api/en/skins.json
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |

## Running Tests

```bash
npm test
```

Coverage report:

```bash
npm run test:coverage
```

Coverage is collected from `lib/`, `hooks/` and `context/` directories.