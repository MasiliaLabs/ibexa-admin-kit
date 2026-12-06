# Contributing to masilia/ibexa-admin-kit

Thank you for taking the time to contribute. Bug reports, ideas and pull requests are welcome.

## Reporting a bug or asking for a feature

Open an [issue](https://github.com/MasiliaLabs/ibexa-admin-kit/issues/new/choose) and fill the template. For a bug, give the versions of the package, PHP and Ibexa, what you did, what you expected and what happened. Security problems go through the [security policy](SECURITY.md), never through a public issue.

## Working on the code

```bash
git clone https://github.com/MasiliaLabs/ibexa-admin-kit.git
cd ibexa-admin-kit
```

Before you open a pull request, run what the continuous integration runs:

```bash
composer install
vendor/bin/phpunit && vendor/bin/phpstan analyse --memory-limit=2G --no-progress
vendor/bin/php-cs-fixer fix --dry-run --diff && vendor/bin/rector process --dry-run --no-progress-bar
cd src/bundle/Resources/public/admin
node --experimental-strip-types --import ./test-hooks/register.mjs --test '**/*.test.ts'
npm install --no-save --no-package-lock typescript@~5.9 @types/react@^19 @types/react-dom@^19 && npx tsc -p tsconfig.json
```

The page template (`src/bundle/Resources/views/themes/admin/masilia_kit/page.html.twig`) is tested with PHPUnit.

### Where a file goes

The sources are in `src/bundle/Resources/public/admin/`, laid out as a library:

| Folder | What | Public as |
| --- | --- | --- |
| `components/` | One component per file, `PascalCase.tsx`, with the types of its props exported | `@masilia-admin-kit` |
| `hooks/` | `useX.ts` | `@masilia-admin-kit` (`useDismissable` is internal) |
| `lib/` | TypeScript with no React and no DOM at load time, one file per domain, its test next to it | `@masilia-admin-kit/lib` |
| `internal/` | The logic behind a component, tested apart (named for what it does, not after the component: `details.ts` next to `Details.tsx` collide on a file system that ignores case) | nothing |
| `ids/` | The gateway to the Ibexa design system | `@masilia-admin-kit/ids` |
| `testing/` | Helpers for the tests of the packages | `@masilia-admin-kit/testing` |
| `styles/` | The stylesheet | `@masilia-admin-kit/styles` |

A new file is declared in `public-api.json` (an entry point, or `internal`) and, for an entry point, re-exported by its barrel (`index.ts`, `lib/index.ts`): `public-api.test.ts` fails otherwise. Their tests run with Node 24 as they are, without any package to install: the logic that is tested lives in `.ts` files, the components in `.tsx` files are checked by `tsc` and by the build of the project that uses the package.

## Pull requests

- Target the `main` branch and keep the change focused on one thing.
- Add or update the tests that cover it.
- Describe what changes for the people who use the package, and update the `CHANGELOG.md` (the `Unreleased` section).
- Commit messages start with `feat:`, `fix:`, `refactor:`, `docs:`, `ci:` or `chore:`.

By contributing you agree that your contribution is released under the [MIT license](LICENSE) of the project.

## Versioning and maintenance

- **Semantic Versioning.** Releases are `MAJOR.MINOR.PATCH`. While the version is `0.x`, a minor version may contain breaking changes; they are always listed under *Changed* with the bold marker **Breaking:** in the [CHANGELOG](CHANGELOG.md).
- **What the promise covers.** The contracts (`Masilia\Contracts\…`, `src/contracts`), the configuration of the bundle, the console commands, the routes and the Twig functions are public: they change only in a major version (a minor one before 1.0), after a deprecation when that is possible. **The entry points listed in [`public-api.json`](src/bundle/Resources/public/admin/public-api.json) are public too** (`@masilia-admin-kit`, `/lib`, `/testing`, `/ids`, `/styles`), with the names they export there; `/ids` is a gateway to the Ibexa design system, of which only the names listed are promised, and the `internal` modules are parts of the components. Everything else (`src/bundle` classes, the other TypeScript sources) is internal and may change in any release. The release workflow compares the file with the previous version and stops a release that removes a name (or adds one in a patch) when the version does not allow it. A test keeps the file and the sources in step: changing what a public module exports is a change of the API, made in both on purpose (a new name: a minor version; removing or renaming one: a major version, after a deprecation).
- **What a version number says (from 1.0).** A new component, a new prop or a new name in a public module is a **minor** version, never a patch. A fix that changes what a component draws (its DOM, the classes a project can select) is written in the CHANGELOG under *Changed*, and is a major version when a project can depend on it. Removing or renaming a public name, a prop, or a value that a prop accepts is a major version, after a deprecation. A major version comes with its section in [UPGRADE.md](UPGRADE.md).
- **Deprecations** are announced in the CHANGELOG (*Deprecated*) and in the code (`@deprecated` with the version), and kept for at least one minor version before they are removed.
- **Supported versions.** Fixes go to the latest minor version only (see [SECURITY.md](SECURITY.md)); upgrade to it before reporting a problem.
- **Releasing** (maintainers): the `Unreleased` section of the CHANGELOG becomes the new version with its date, `composer.json` gets the matching `branch-alias`, then an annotated tag is pushed; the *Release* workflow publishes the GitHub release from the CHANGELOG, and Packagist picks the tag up by itself.
