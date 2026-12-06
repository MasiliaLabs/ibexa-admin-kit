// What Ibexa provides to an admin page at build time (its Encore aliases) and the kit reads. They ship JavaScript without typings: the
// kit types what it uses in `ids.ts` (the design system) and in `Pagination.tsx` (the helper), and the type check of the kit stops here.
declare module '@ids-components';
declare module '@ids-components/components/Chip';
declare module '@ids-components/components/AltRadio/AltRadiosListField';
declare module '@ibexa-admin-ui-helpers/pagination.helper';
