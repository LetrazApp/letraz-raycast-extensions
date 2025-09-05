# Letraz Team Details (Raycast Extension)

Search and view Letraz team member details directly from Raycast.

## Features

- **Search** by name, email, or position
- **Detail view** with position, department, contact links, and bio
- **Copy actions** for email and phone
- **Smart caching** with on-disk TTL to reduce network calls
- **Environment-aware** admin base URL:
  - Development: `http://localhost:3000`
  - Production: `https://admin.letraz.app`

## Requirements

- Raycast app installed
- Node.js 18+
- A valid Letraz Admin API Token (generated from the admin panel)

## Installation & Development

```bash
npm install
npm run dev
```

This launches the extension in Raycast's develop mode. When prompted in Raycast, set the extension preference:

- `API Token`: paste your Bearer token from the admin panel

## Commands

- `Search`: Search team member in Letraz's directory

## Preferences

- `API Token` (required): Used as `Authorization: Bearer <token>` for requests

## Scripts

- `npm run dev`: Start Raycast develop mode
- `npm run build`: Build the extension
- `npm run lint`: Lint the project
- `npm run fix-lint`: Lint with autofix
- `npm run publish`: Publish to Raycast Store (maintainers only)

## How It Works

- Reads the admin base URL from `constants.ts` based on `environment.isDevelopment`
- Fetches team data from `/api/team/search` on the Letraz Admin site
- Caches per-query results using `@raycast/api` `Cache` for 5 minutes

## License

MIT — see the repository-level `LICENSE` file.
