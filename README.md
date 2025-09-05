# Letraz Raycast Extensions

A collection of Raycast extensions maintained by the Letraz team.

## Overview

This repository hosts Raycast extensions that streamline common workflows for the Letraz team and community. Each extension lives in its own directory with its own `package.json`, scripts, and README.

## Repository Structure

- `letraz-team-details/`: Search and view Letraz team member details from Raycast

## Getting Started

### Prerequisites

- Node.js 18+
- Raycast app installed
- Raycast CLI available (comes with the app; see the [Raycast docs](https://developers.raycast.com/basics/create-your-first-extension))

### Develop an Extension

Example with `letraz-team-details`:

```bash
cd letraz-raycast-extensions/letraz-team-details
npm install
npm run dev # launches Raycast in develop mode
```

The `letraz-team-details` extension requires an API token:
- Open Raycast → run the extension → set the `API Token` preference
- Obtain the token from the Letraz admin panel

### Useful Scripts (inside an extension folder)

- `npm run dev`: Start Raycast develop mode
- `npm run build`: Build the extension
- `npm run lint`: Lint
- `npm run fix-lint`: Lint with autofix
- `npm run publish`: Publish to the Raycast Store (maintainers only)

## Contributing

We are not currently accepting external contributions. If you’re interested in joining our core team, please read our [CONTRIBUTING.md](CONTRIBUTING.md).

## License

This repository is licensed under the MIT License. See [LICENSE](LICENSE).

## Links

- Raycast Developer Docs: https://developers.raycast.com/
- Letraz: https://letraz.app/
