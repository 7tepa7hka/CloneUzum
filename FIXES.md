# Bozor build fixes — summary

Verified in this environment: `tsc --noEmit` (both configs) — **0 errors**. `eslint .` — **0 errors**.
`npm run build` compiles and bundles successfully (TypeScript + webpack); it can only be fully completed
on a machine with real internet access to `binaries.prisma.sh` (Prisma's engine CDN) and a real Postgres —
see "Not fixable in this sandbox" below.

## 1. `BannerPosition` / Prisma client errors
Your `prisma/schema.prisma` was correct — `enum BannerPosition` was defined properly. The client had
simply never been generated (`npx prisma generate` was never run against a working setup), so every
enum/model import from `@prisma/client` was broken. No schema changes were needed; running
`prisma generate` on a machine with normal internet access resolves this immediately.

## 2. `noUncheckedIndexedAccess` breaking localized JSON lookups
Your `tsconfig.json` has `noUncheckedIndexedAccess: true`, which makes `Record<string,string>[key]`
return `string | undefined`. Several places assumed it was always `string`:
- Added `src/lib/i18n-json.ts` → `pickLocaleText(value, locale, fallback?)`, a small typed helper with a
  guaranteed string fallback.
- Wired it into: `src/lib/data/form-options.ts`, `src/lib/data/cities.ts`, `src/lib/data/content.ts`,
  `src/app/admin/categories/page.tsx`, `src/app/admin/moderation/products/page.tsx`.
- `src/app/(storefront)/catalog/[...slug]/page.tsx`: guarded the possibly-`undefined` last URL segment.
- `src/components/product/gallery.tsx`: guaranteed-defined fallback for the active gallery image.

## 3. Auth.js (`next-auth` v5) type conflicts — real dependency mismatch
`@auth/prisma-adapter` (`^2.7.4`, resolved to `2.11.3`) pulled in `@auth/core@0.41.3`, while
`next-auth@5.0.0-beta.25` requires `@auth/core@0.37.2` internally. npm was installing **two physically
separate copies** of `@auth/core`, so the `Adapter`, `User`, `Session`, and `JWT` types didn't match
each other structurally — this was the actual root cause of the auth type errors, not a code bug.

Fixed by:
- Pinning `@auth/prisma-adapter` to the exact `2.7.4` the code was written against.
- Adding `@auth/core: 0.37.2` as a direct dependency + an `overrides` entry in `package.json`, so npm
  hoists one shared copy instead of nesting two.
- Extending `src/types/next-auth.d.ts` to also augment `@auth/core/jwt` and `@auth/core/types`
  (not just the `next-auth` re-export modules, which don't carry declaration merges through).
- `user.id` is optional in upstream `@auth/core` types (can't be narrowed to required via declaration
  merging — TypeScript disallows that). Since your `authorize()` and the Prisma adapter always populate
  it, `auth.ts`/`auth.config.ts` now assert `user.id as string` at the two call sites, with a comment
  explaining why it's safe.

## 4. Misc real type errors
- `src/components/cart/cart-item-row.tsx`, `src/components/product/review-item.tsx`: `startTransition`
  callbacks were returning `Promise<ActionResult>`, which React 19 disallows (it must be void-returning).
  Rewrote them to `await` the action and actually handle failure — this also fixes previously-silent
  failures (e.g. a failed quantity update showed no error toast before).
- `src/components/home/category-grid.tsx`: was indexing the entire `lucide-react` namespace by string,
  which includes non-component exports; switched to direct icon component references (typed
  `LucideIcon`), which is both correctly typed and clearer.
- `src/components/seller/product-form.tsx`: `parsedVariants` had no inferrable type; typed it explicitly
  against `ProductFormInput["variants"]`.
- `src/lib/data/seller.ts`: `select` referenced `createdAt` directly on `OrderItem`, which doesn't have
  that column (only `Order` does, already selected via the nested relation) — removed the invalid key.

## Not fixable in this sandbox (will work on Vercel / any normal machine)
- **Prisma engine binaries**: `binaries.prisma.sh` isn't reachable from this sandbox's network
  allowlist. `npx prisma generate` needs this to fetch the actual query/schema engine. On Vercel this
  works automatically as a normal build step — no config changes needed.
- **Google Fonts**: `next/font/google` in `src/app/layout.tsx` fetches `Inter`/`Manrope` at build time;
  `fonts.googleapis.com` is also outside this sandbox's allowlist. The code is unchanged and correct —
  this will resolve normally on Vercel.
- Given the above, the very last mile of `npm run build` (static generation of DB-backed routes like
  `/sitemap.xml`) and `npm run dev` could not be executed end-to-end here. Everything upstream of that
  — TypeScript, ESLint, and full webpack compilation/bundling of all 39 routes — passed cleanly.
