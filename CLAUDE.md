# CLAUDE.md — AI Assistant Guide for congenial-dollop

## Project Overview

**DropScope · AdSpy Repair** — A React-based web application for meta ads research and intelligence. It integrates directly with the Meta (Facebook) Ads Library API to fetch live advertising data for the Netherlands (NL) and Belgium (BE) markets.

The application allows users to search active Meta ads by keyword, aggregates advertiser data across both countries, and displays ranked results with platform breakdowns and Facebook page links.

## Repository Structure

```
congenial-dollop/
├── .gitkeep                       # Repository placeholder (on main/master)
├── ProductResearchApp.jsx         # Main (and only) React component (on codex/ branch)
└── CLAUDE.md                      # This file
```

### Branches

| Branch | Purpose |
|--------|---------|
| `main` / `master` | Empty base branch (contains only `.gitkeep`) |
| `codex/add-product-modal-functionality` | Primary feature branch with `ProductResearchApp.jsx` |
| `claude/*` | AI-assisted development branches |

## Key Source File

### `ProductResearchApp.jsx`

Single-file React component (~238 lines) containing:

- **Constants**: `API_VERSION` (`v21.0`), `META_API_BASE` — Meta Graph API configuration
- **`styles` object** — Inline CSS with a dark theme (Slate/Indigo palette)
- **`safeJson(res)`** — Safe JSON response parser with error swallowing
- **`mapAdsResponse(data, country)`** — Transforms raw Meta API response into aggregated advertiser data, sorted by ad count, capped at top 15
- **`fetchMetaAds({ accessToken, query, country, limit })`** — Fetches active ads from the Meta Ads Library Archive endpoint
- **`ProductResearchApp` (default export)** — Main React functional component with search UI and results display

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI Framework | React (functional components, Hooks: `useState`, `useMemo`) |
| External API | Meta Graph API v21.0 (`/ads_archive` endpoint) |
| HTTP Client | Browser Fetch API (no polyfills) |
| Styling | Inline CSS via JavaScript style objects |

### No Build Tooling Configured Yet

This project currently has **no**:
- `package.json` / dependency manager
- Bundler (Webpack, Vite, etc.)
- Linter (ESLint) or formatter (Prettier)
- Test framework (Jest, Vitest, etc.)
- CI/CD pipeline (GitHub Actions, etc.)

The component is a standalone `.jsx` file intended to be integrated into a larger React project or bootstrapped with a tool like Vite or Create React App.

## Development Workflows

### Running the App

Since there is no build system, to work with this component you would need to:
1. Set up a React project (e.g., `npm create vite@latest -- --template react`)
2. Install React as a dependency
3. Import and render `ProductResearchApp` as the root component
4. Provide a valid Meta Access Token with Ads Archive API permissions at runtime

### No Scripts / Commands Available

There are no `package.json` scripts, Makefiles, or other task runners configured.

### Testing

No test framework is set up. When adding tests, consider:
- Unit tests for `mapAdsResponse` (pure data transformation)
- Unit tests for `fetchMetaAds` (mock the Fetch API)
- Component tests for `ProductResearchApp` (React Testing Library)

## Code Conventions

### Language & Naming
- **JavaScript/JSX** (no TypeScript)
- **camelCase** for variables and functions
- **PascalCase** for React components
- UI text strings are in **Dutch** (e.g., "Onbekend", "Voeg een Meta access token toe", "Ophalen...")

### React Patterns
- Functional components only (no class components)
- State managed via `useState` hooks
- Derived values via `useMemo`
- Inline styles via a `styles` constant object (no CSS files or CSS-in-JS libraries)

### API Integration
- Meta Graph API v21.0 — `/ads_archive` endpoint
- Dual-country parallel fetch (`Promise.all` for NL and BE)
- Error messages extracted from `data.error.message` or HTTP status

### Error Handling
- `safeJson` wraps `res.json()` in try-catch, returns `null` on failure
- API errors surface as thrown `Error` instances with descriptive Dutch-language messages
- UI displays errors in red (`#f87171`)

## Important Notes for AI Assistants

1. **No package.json exists** — Do not assume you can run `npm install`, `npm test`, or `npm run build`. If scaffolding is needed, it must be created from scratch.
2. **The main code lives on `codex/add-product-modal-functionality`**, not `main` or `master`.
3. **Dutch UI strings** — Maintain the existing Dutch language for user-facing text when modifying UI code.
4. **Meta API access token** — The app requires a valid token at runtime. Never hardcode tokens in source.
5. **Inline styles** — Follow the existing `styles` object pattern rather than introducing CSS files or styled-components unless explicitly requested.
6. **No environment variables** — There is no `.env` file or environment variable system. The access token is entered by the user in the UI.
7. **Security consideration** — The access token is stored in component state and sent directly to the Meta API from the client. Be mindful that this is a client-side-only architecture.
