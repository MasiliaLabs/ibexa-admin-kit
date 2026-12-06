# Upgrade notes

What to change in a project when a version of `masilia/ibexa-admin-kit` asks for it. The details of every release are in the [CHANGELOG](CHANGELOG.md).

## From 0.2 to 1.0

The code of 0.2.4 keeps working in 1.0 **if it only uses the public API**, which is now written down in [`public-api.json`](src/bundle/Resources/public/admin/public-api.json). Check these two things:

1. **Import only the public modules** (`@masilia-admin-kit/<module>`). The files that are not in the `public` list are the parts of the components and are not promised: `alerts`, `anchor`, `contextSlots`, `datetime`, `detailsContent`, `pages`, `selection`, `sort`, `tabsNav`, `taggify` and `useDismissable`. If you used one, ask for what you need to be added to a public module.
2. **From `ids`, use only** `Button`, `Tag`, `TagType`, `Icon`, `AssetsProvider` and `AltRadiosListField`. The other names of that file are for the components of the kit.

Constraint: `"masilia/ibexa-admin-kit": "^1.0"`. Before 1.0 a minor version could break (`^0.2` did not admit 0.3); from 1.0 a minor version only adds.
