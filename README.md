# TechBase Production landing page

Repositório da techbase, que traz o site oficial.

React + Vite + Tailwind landing page for TechBase Production. The source is in [`work/`](./work/); static media is copied from `work/public/assets` during Vite builds.

## Local development

From the repository root, run `npm.cmd run dev`. Build production assets with `npm.cmd run build`.

## GitHub Pages

The workflow in [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) builds the Vite app and publishes `work/dist` on pushes to `main`. The repository must have GitHub Pages configured to use GitHub Actions.
