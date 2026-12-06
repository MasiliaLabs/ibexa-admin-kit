# Upgrade notes

What to change in a project when a version of `masilia/ibexa-admin-kit` asks for it. The details of every release are in the [CHANGELOG](CHANGELOG.md).

## From 0.2 (or 1.0.0-rc.1 and rc.2) to 1.0

**What changes: the import paths.** The kit used to be one file per module (`@masilia-admin-kit/Table`); it is now five entry points, and the public API is written down in [`public-api.json`](src/bundle/Resources/public/admin/public-api.json). The names that the modules export, and what they do, are the same: only where you import them from changes.

| You import | Import it from now on |
| --- | --- |
| a component or a hook: `@masilia-admin-kit/Table`, `/Dialog`, `/Field`, `/Dropdown`, `/ContextMenu`, `/useDebounced`… (every `.tsx` file, and `useDebounced`) | `@masilia-admin-kit` |
| `@masilia-admin-kit/http`, `/i18n`, `/notify`, `/admin`, `/files`, `/language`, `/color`, `/buttons`, `/icons`, `/adapters`, `/udw` | `@masilia-admin-kit/lib` |
| `@masilia-admin-kit/testing` | `@masilia-admin-kit/testing` (unchanged) |
| `@masilia-admin-kit/ids` | `@masilia-admin-kit/ids` (unchanged), and only `Button`, `Tag`, `TagType`, `Icon`, `AssetsProvider` and `AltRadiosListField` |
| `@use '@masilia-admin-kit/kit'` | `@use '@masilia-admin-kit/styles'` |

```diff
-import { DataTable } from '@masilia-admin-kit/Table';
-import { DropdownField } from '@masilia-admin-kit/Dropdown';
-import { request } from '@masilia-admin-kit/http';
-import { notify } from '@masilia-admin-kit/notify';
+import { DataTable, DropdownField } from '@masilia-admin-kit';
+import { notify, request } from '@masilia-admin-kit/lib';
```

Two more things:

1. **Do not use what is not public.** `alerts`, `anchor`, `contextSlots`, `datetime`, `detailsContent`, `pages`, `selection`, `sort`, `tabsNav`, `taggify` and `useDismissable` are the parts of the components and have no entry point any more. If you used one, ask for what you need to be added to a public module. From `ids`, use only the six names above: the others are for the components of the kit.
2. **Test helpers that read the kit from Node** (a `test-hooks/resolve-ts.mjs` that maps `@masilia-admin-kit/…` to the sources): the folders `lib/` and `testing/` have an `index.ts`; resolve `@masilia-admin-kit/lib` and `/testing` to them, and `@masilia-admin-kit` to the folder of the kit.

`vendor/bin/masilia-check-kit-imports` (from `masilia/ibexa-dev-tools` 1.0) lists every import that is not one of the entry points.

Constraint: `"masilia/ibexa-admin-kit": "^1.0"`. Before 1.0 a minor version could break (`^0.2` did not admit 0.3); from 1.0 a minor version only adds.
