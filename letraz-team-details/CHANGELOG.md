# Team Changelog

All notable changes to the `letraz-team-details` Raycast extension will be documented in this file.

The format is based on Keep a Changelog and this project adheres to Semantic Versioning.

## [Unreleased]

## [0.1.0] - 2025-09-05
### Added
- Initial release of Letraz Team Details Raycast extension
- Search command to find team members by name, email, or position
- Detail view with position, department, joined date, contact links, and bio
- Copy actions for email and phone
- Disk-backed caching with 5-minute TTL to reduce network calls
- Environment-based admin base URL (development vs production)
- TypeScript, ESLint, and Prettier configuration

### Security
- API Token preference; requests use `Authorization: Bearer <token>`
