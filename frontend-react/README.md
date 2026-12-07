# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default {
  // other rules...
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: ['./tsconfig.json', './tsconfig.node.json'],
    tsconfigRootDir: __dirname,
  },
}
```

- Replace `plugin:@typescript-eslint/recommended` to `plugin:@typescript-eslint/recommended-type-checked` or `plugin:@typescript-eslint/strict-type-checked`
- Optionally add `plugin:@typescript-eslint/stylistic-type-checked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and add `plugin:react/recommended` & `plugin:react/jsx-runtime` to the `extends` list

## Architecture

The application follows Feature-Sliced Design 2.1 with a pages-first
decomposition:

- `src/app` bootstraps React, Keycloak, the MUI theme and global styles.
- `src/pages/home` owns the single screen and its local header, player,
  playlist and profile parts. Parts used by only one page stay in that page.
- `src/shared` contains typed API requests, API URLs and the unchanged
  NSwag-generated DTO file.

Cross-slice imports use the `@/` alias and public APIs. Imports inside a slice
are relative. The structure is checked by the official Steiger recommended
plugin without rule overrides:

```sh
npm run lint:fsd
```

## Requirements

Node.js 22.18 or newer is required by Steiger. The Docker build uses Node 22.

## Known backend upload contract issue

`FilesController.OnPostUploadAsync` validates `IFormFile.Name`, which is the
multipart field name, instead of the uploaded file name. The frontend keeps the
required multipart field named `files` (matching the action parameter), so the
backend's `.mp3` check cannot pass and uploads currently return `403 Forbidden`.
The current action returns
`Ok(new { files })`, but the frontend also treats an empty `2xx` body as a
successful upload defensively.

## Tests

The suite uses Vitest, React Testing Library and jsdom.

```sh
npm test            # run the tests once
npm run test:coverage  # run with the enforced 100% coverage thresholds
npm run typecheck:tests  # type-check the source together with the tests
```

Coverage is measured with Istanbul over every executable TypeScript/TSX file in
`src` (including `app/main.tsx` and modules that no other module imports). The
`test:coverage` command fails when any line, statement, function or branch is
not covered.
