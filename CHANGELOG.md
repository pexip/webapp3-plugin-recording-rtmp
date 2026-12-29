# Change Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/) and this
project adheres to [Semantic Versioning](http://semver.org/).

## [Unreleased]

### Added

- Add a development server that proxies Webapp3 and its API to a configurable
  Pexip Infinity target, with an automatically generated development manifest
  and HTTPS certificate.
- Add a plugin-scoped logger and `PluginError`, and include build metadata in
  the startup log and production build.
- Add Vitest tests and document the available development, test, lint,
  formatting, and build scripts.
- Add reusable GitHub Actions workflows for pull request validation and
  tag-based releases with a downloadable plugin ZIP.

### Changed

- Update dependencies and project structure, and rename the package to
  `webapp3-plugin-recording-rtmp`.
- Type-check the project as part of the production build and declare supported
  Node.js and npm versions.
- Register the plugin using its package name and major version.

### Fixed

- Prevent a completed recorder disconnect from clearing a newer recorder.

### Removed

- Remove the static development manifest and config files; the development
  server now supplies the manifest and proxies the required services.

## [2.0.1] 2025-10-13

### Fixed

- Avoid displaying stopped recording notification when a user leaves the
  conference.

## [2.0.0] 2025-10-07

### Changed

- Update dependencies.
- Migrate event `participantLeft` to `participantActivities`.
- Rename `recordingAddress` to `recordingUri`.

## [1.0.0] 2025-03-26

### Added

- Add recording support with a static and dynamic recording URI.
