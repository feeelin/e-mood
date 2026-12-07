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
This is an existing backend defect; the frontend contract is preserved and no
backend changes are made in this migration. The current action returns
`Ok(new { files })`, but the frontend also treats an empty `2xx` body as a
successful upload defensively.

## Mutation audit reproduction

The stage 2 mutation audit was run in an isolated copy so the project
dependencies stay untouched. It used StrykerJS `10.1.1`,
`@stryker-mutator/vitest-runner` `10.1.1`, Vitest `2.1.9`, jsdom 25 and Node
`v24.23.0`. Those packages were installed only in the audit copy; they are not
added to this project's `package.json` or `package-lock.json`.

```sh
# In an isolated copy of frontend-react:
npm install --no-save \
  @stryker-mutator/core@10.1.1 \
  @stryker-mutator/vitest-runner@10.1.1
npx stryker run --configFile stryker.conf.json
```

The exact `stryker.conf.json` used for the external runs:

```json
{
  "$schema": "./node_modules/@stryker-mutator/core/schema/stryker-schema.json",
  "testRunner": "vitest",
  "plugins": ["@stryker-mutator/vitest-runner"],
  "vitest": { "configFile": "vitest.config.ts", "related": false },
  "mutate": ["src/**/*.{ts,tsx}", "!src/**/*.d.ts"],
  "coverageAnalysis": "perTest",
  "reporters": ["clear-text", "progress", "json", "html"],
  "jsonReporter": { "fileName": "reports/mutation.json" },
  "htmlReporter": { "fileName": "reports/mutation.html" },
  "timeoutMS": 15000,
  "timeoutFactor": 2,
  "concurrency": 4,
  "tempDirName": ".stryker-tmp",
  "ignorePatterns": ["coverage", "dist"],
  "cleanTempDir": false,
  "logLevel": "info"
}
```

Both final runs produced the same result. Stryker killed 440 of 513 mutants
(85.77%). The remaining 73 affect presentation or are equivalent in the
tested environment. There were no uncovered mutants, timeouts, or errors.
Targeted replays applied one mutation at a time and ran
`npx vitest run <affected-test-file>`.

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
