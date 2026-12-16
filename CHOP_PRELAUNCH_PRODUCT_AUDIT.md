# CHOP — Pre-Launch Product Readiness & Technical Audit

**Prepared for:** CHOP Co-Founders (CEO / Founder & CTO)  
**Brand:** CHOP — *Good food, closer to you.*  
**Target Launch Communities:** Ijebu Ode & Ijagun (TASUED & Surrounding Communities), Ogun State, Nigeria  
**Audit Date:** December 13, 2026  
**Audit Scope:** Full read-only technical, product, UX, security, payments, fulfilment, SEO, PWA, and operational readiness audit. Zero source files, schemas, or deployment settings were modified during this audit.

---

## 1. Executive Summary

CHOP has an unusually thoughtful frontend foundation for a pre-launch local food marketplace. The brand voice is grounded in Ijebu Ode and Ijagun food culture, the design system (`Outfit` + `Plus Jakarta Sans`, warm `#F7F6F2` light and `#0D0D0C` dark palettes) is clean and responsive, the food taxonomy balances everyday Nigerian staples alongside Ijebu classics, and the codebase strictly avoids fabricated restaurants, fake reviews, or fictional CHOP-owned rider fleets.

**However, CHOP is NOT ready for public launch with real customers or real kitchens.**

The single largest architectural finding of this audit is a split between the UI layer and the backend layer:

1. **Only customer authentication and basic profile identity** (`src/lib/supabase.ts` `authService`) communicate with Supabase.
2. **Every other marketplace workflow**—vendor applications, vendor approval, vendor storefronts, menus, orders, waitlist signups, saved addresses, favourite vendors/meals, complaints, refunds, delivery fees, and audit logs (`src/lib/store.tsx`)—**runs exclusively in browser `localStorage` and React state**.
3. **Online payments (Flutterwave / Paystack), Supabase Edge Functions, image storage uploads, real vendor notifications, and secure vendor/admin authentication do not yet exist in code.**

If two people open CHOP on two different phones today:
- A customer cannot see any vendor approved by an admin on another device.
- A vendor cannot receive an order placed by a customer on another device.
- Waitlist registrations submitted by the public stay trapped on each visitor's own phone browser and never reach the founder's Admin Console.

| Readiness Dimension | Current Verdict | Blocking Risk |
|---|---|---|
| Visual UI, Brand & Pre-Launch Honesty | **Strong** | Minimal; polished empty states and authentic copy |
| Customer Discovery & Taxonomy | **Strong (Client-Only)** | Reads only local browser memory instead of Postgres |
| Customer Auth & Profile Identity | **Mostly Built** | OAuth PKCE `?code` flow & username self-check edge bugs |
| Cart, Checkout & Guest Flow | **Prototype Stage** | Multi-vendor cart corruption bug; local-only orders; no online payments |
| Payments & Commission (Flutterwave) | **Not Implemented** | Zero payment initialization, webhooks, splits, or settlements |
| Vendor Onboarding & Workspace | **Prototype Stage** | Passwordless access-by-phone/ref bug; local-only CRUD; no alerts |
| Admin Control Centre | **Client-Side Prototype** | Hardcoded/client-bundled PIN (`2026`); RLS mismatch; local-only data |
| Database Security & RLS Policies | **Critical Gaps** | Privilege escalation on `profiles.role`; forged order inserts allowed |
| Technical SEO & Social Linking | **Foundational** | Pure CSR SPA limits storefront indexing; `@chop.ijebuhq` Instagram unlinked |
| Progressive Web App (PWA) | **Code Complete** | Passed automated build/manifest/SW checks; awaits real HTTPS devices |

---

## 2. Part 1: Actual Repository & Infrastructure State

### 2.1 Workspace Path & Git Verification
- **Expected Repository Path (per brief):** `/Users/abdul-jnr/Desktop/chop` (branch `actual-chop-app`). Access to `/Users/abdul-jnr/Desktop/chop` failed inside the workspace sandbox (`Operation not permitted`).
- **Actual Audited Workspace:** `/Users/abdul-jnr/Desktop/chop-ijebu`.
- **Git Status:** `/Users/abdul-jnr/Desktop/chop-ijebu` **does not contain a `.git` directory** (`fatal: Unable to read current working directory` / no `.git` entry in root listing). Source control synchronization between `/Users/abdul-jnr/Desktop/chop` (`actual-chop-app`) and `/Users/abdul-jnr/Desktop/chop-ijebu` must be reconciled by the CTO before the next build cycle.

### 2.2 Stack, Dependencies & Environment Configuration
- **Frontend Stack (`package.json`):** React `^19.0.0`, React DOM `^19.0.0`, TypeScript `~5.7.2`, Vite `^6.2.0`, Tailwind CSS `^4.0.9` (`@tailwindcss/vite`), `lucide-react` `^1.16.0`. No runtime `@supabase/supabase-js` SDK or payment SDK is installed—Supabase Auth and PostgREST calls in `src/lib/supabase.ts` use native `fetch()`.
- **Environment Files:** Only `.env.example` exists in `/Users/abdul-jnr/Desktop/chop-ijebu` (no `.env` or `.env.local` file is present locally). Without production Vercel/local `.env` keys (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), `isSupabaseConfigured` (`src/lib/supabase.ts:14-19`) evaluates to `false` and authentication falls back to `localStorage`.
- **Backend / Serverless Layer:**
  - Database SQL exists (`supabase/schema.sql`, `supabase/migrations/20261205_marketplace_extensions.sql`, `supabase/migrations/20261206_customer_identity_auth.sql`).
  - **No `supabase/functions/` directory exists** anywhere in the repository. Zero Edge Functions or serverless Vercel API routes exist for order validation, Flutterwave webhooks, or privileged vendor/admin actions.

### 2.3 Backend Wiring Reality Map (`src/lib/supabase.ts` vs `src/lib/store.tsx`)

| Domain | Tables / RPCs Defined in SQL | Connected in Frontend? | Actual Storage Used Today |
|---|---|---|---|
| Auth & Session (`auth.users`) | `auth.users` | **Yes** (`authService`) | Supabase GoTrue + `localStorage` fallback |
| Customer Profiles & Identity | `profiles`, `check_username_available`, `claim_verified_guest_orders` | **Yes** (`authService`) | Supabase `/rest/v1/profiles` + `localStorage` fallback |
| Saved Addresses | `customer_addresses` | **No** | `localStorage` (`chop_customer_scoped_data_v1`) |
| Favourite Vendors & Saved Meals | *Not in SQL schema* | **No** | `localStorage` (`chop_customer_scoped_data_v1`) |
| Service Areas & Delivery Fees | `service_areas` | **No** | Static `constants.ts` + `localStorage` (`chop_service_area_fees_v1`) |
| Food Categories & Collections | `food_categories` | **No** | Static `FOOD_CATEGORIES` & `DISCOVERY_COLLECTIONS` in `constants.ts` |
| Vendor Applications | `vendor_applications` | **No** | `localStorage` (`chop_vendor_applications_v1`) |
| Approved Vendors & Store Settings | `vendors` | **No** | `localStorage` (`chop_approved_vendors_v1`) |
| Menus, Prices & Options | `menu_items`, `menu_item_options` | **No** | `localStorage` (`chop_menu_items_v1`) |
| Dish & Store Photos | *No Storage bucket config* | **No** | Base64 data URIs (`<=500 KB`) in `localStorage` + `https://` URLs |
| Orders & Order Statuses | `orders` | **No** | `localStorage` (`chop_orders_v1`) |
| Waitlist Registrations | `launch_waitlist` | **No** | `localStorage` (`chop_waitlist_entries_v1`) |
| Complaints & Refunds | `complaints`, `refund_records` | **No** | `localStorage` (`chop_complaints_v1`, `chop_refunds_v1`) |
| Vendor Settlements & Audits | `admin_audit_logs` (no settlement table) | **No** | `localStorage` (`chop_audit_logs_v1`); settlements unbuilt |

---

## 3. Part 12: Complete Feature Inventory

Allowed statuses used strictly as specified:
- **IMPLEMENTED AND VERIFIED**
- **IMPLEMENTED BUT NOT VERIFIED**
- **PARTIALLY IMPLEMENTED**
- **BROKEN**
- **NOT IMPLEMENTED**
- **REQUIRES EXTERNAL CONFIGURATION**
- **REQUIRES FOUNDER OR BUSINESS DECISION**

| Feature Name | Product Area | Current Status | Codebase Evidence | Test Performed | What's Missing | Why It Matters | Recommended Next Step | Owner |
|---|---|---|---|---|---|---|---|---|
| Hub Switcher (`Ijebu Ode` / `Ijagun`) | Customer Discovery | **PARTIALLY IMPLEMENTED** | `SERVICE_LOCATIONS` (`src/lib/constants.ts:23-40`), `Header.tsx`, `Hero.tsx`, `CategoryFilter.tsx` | SSR & unit verified via `verify_taxonomy.ts` | Reads static TS constants instead of `service_areas` table in Supabase | Admin delivery-fee changes aren't shared across users | Fetch active `service_areas` from Supabase on load | CTO |
| Homepage Empty Pre-Launch State | Customer Discovery | **IMPLEMENTED AND VERIFIED** | `MarketplaceEmptyState.tsx:11-175`, `App.tsx:237` | SSR render & unit verified via `verify_all_routes_and_renders.tsx` & `verify_taxonomy.ts` | Direct link from empty state to `/waitlist` page | Customers arriving pre-launch can sign up as users or vendors, but miss quick waitlist capture | Add subtle "Join Launch Waitlist" CTA alongside existing buttons | Shared |
| 11 Food Categories & "Meals Made for Sharing" | Customer Discovery | **PARTIALLY IMPLEMENTED** | `FOOD_CATEGORIES` & `DISCOVERY_COLLECTIONS` (`constants.ts:54-204`), `taxonomy.ts:290-313` | `verify_taxonomy.ts` passed (`11` categories + collection) | DB sync from `food_categories`; cross-hub bug in `getPopulatedCategories` (`taxonomy.ts:297`); category photos mostly `undefined` | Cross-hub delivery kitchens can vanish from category chips in Ijagun; hardcoded categories need code deploy to edit | Fix `getPopulatedCategories` hub match + load/manage categories in DB | CTO |
| Local & Everyday Food Search + Aliases | Customer Search | **PARTIALLY IMPLEMENTED** | `FOOD_DISCOVERY_SUGGESTIONS` (`constants.ts:283-444`), `discoverMenuItems` / `discoverVendors` (`taxonomy.ts:32-166, 319-473`), `Hero.tsx:154-222` | `verify_taxonomy.ts` & `verify_auth_and_transformation.ts` passed | Real DB/Postgres `pg_trgm` query across live vendors; autocomplete dropdown | Currently runs only on local browser array; no live suggestions as user types | Wire Supabase search query + keep `FOOD_DISCOVERY_SUGGESTIONS` alias expansion | CTO |
| Customer Google OAuth & Email Auth | Customer Account | **IMPLEMENTED BUT NOT VERIFIED** | `AuthModal.tsx`, `authService` (`supabase.ts:440-792`), `store.tsx:492-646` | Code inspection & unit helper tests in `verify_auth_and_transformation.ts` (live Supabase unverified) | PKCE `?code=` callback handling (`supabase.ts:498`); Google `auth_providers` update on returning email users; live Google Cloud Console / Supabase config | PKCE is Supabase's modern OAuth default—if enabled, Google login returns to homepage silently unsigned-in | Support PKCE `?code=` exchange + verify Google OAuth in staging | CTO |
| Display Name & `@username` Onboarding | Customer Account | **PARTIALLY IMPLEMENTED** | `AuthModal.tsx:130-186, 810-903`, `check_username_available` (`20261206:72-92`, `supabase.ts:387-438`) | Code inspection & format checks | `excludeUserId` is NOT passed to SQL RPC—existing users editing or re-entering onboarding hit self-collision blocking `Continue` | Blocks onboarding completion if user re-enters step with their own reserved handle | Update SQL RPC `check_username_available(p_username, p_exclude_user_id)` | CTO |
| Saved Addresses, Favourites & Order History | Customer Account | **PARTIALLY IMPLEMENTED** | `CustomerAccountModal.tsx`, `store.tsx:1528-1649`, `customer_addresses` (`schema.sql:143-154`) | Code inspection only | Stored 100% in `localStorage`; `customer_addresses` table unused; no DB table for favourite vendors/meals; `/account` defaults to `'orders'` tab (`store.tsx:656`) | Switching phone or clearing cache erases customer favourites, addresses, and history | Persist addresses, favourites & preferences in Supabase + fix default `/account` tab | CTO |
| Verified Guest-Order Claiming | Customer Conversion | **PARTIALLY IMPLEMENTED** | `OrderTrackerModal.tsx:385-408`, `store.tsx:442-464`, `claim_verified_guest_orders` (`20261206:96-133`) | SQL & TypeScript inspection | `orders` table is never populated by frontend (`placeOrder` stays local), so SQL claim RPC has no real orders to claim | Guest conversion works in one browser only, not across DB | Connect `placeOrder` to Supabase `orders` so `claim_verified_guest_orders()` links real rows | CTO |
| Cart & Multi-Vendor Guard | Cart & Checkout | **BROKEN** | `store.tsx:1349-1371` (`addToCart`), `StorefrontModal.tsx:87`, `CartDrawer.tsx:38, 199` | Code trace (`addToCart` vs `placeOrder`) | `addToCart` permits items from Vendor B while `CartDrawer` & `placeOrder` submit everything under `cart[0].vendorId` | Customer can accidentally order Dish B from Vendor A's store, corrupting kitchen fulfilment & payouts | Enforce single-vendor cart rule in `addToCart` with clear "Replace Cart?" prompt | CTO |
| Guest & Customer Checkout (`placeOrder`) | Cart & Checkout | **PARTIALLY IMPLEMENTED** | `CartDrawer.tsx:101-536`, `store.tsx:1407-1498` | `verify_e2e_marketplace.ts` (client state only) | Server-side DB insert, price/total verification, `CartDrawer` async `currentUser` prefill sync (`lines 64-66`), `directions` input, minimum order check, double-submit ref lock | Orders stay in customer's own browser; vendors never receive them; prices can be tampered client-side | Move `placeOrder` into validated Supabase Edge Function `create-order` | CTO |
| Order Tracking & Customer Cancellation | Cart & Orders | **PARTIALLY IMPLEMENTED** | `OrderTrackerModal.tsx:1-421`, `store.tsx:1500-1526` | `verify_e2e_marketplace.ts` (local transitions) | Real-time Supabase order status subscription / cross-device order lookup (`orderNumber` + token) | Refreshing on another device loses guest order tracking; statuses never update live from kitchen | Add Supabase Realtime subscription + secure guest tracking lookup | CTO |
| Online Payments (Flutterwave / Paystack) | Payments | **NOT IMPLEMENTED** | `.env.example:12-13`, `CartDrawer.tsx:71, 483-495` (locked to `cash_on_delivery`) | Code grep across `src/` & `supabase/` | Flutterwave SDK/redirect, webhook handler, server verification, failed/duplicate payment guards, split/subaccount logic | Cannot collect automated card/transfer payments or CHOP commission electronically | Build Flutterwave server-verified Edge Function flow after commercial decisions | Shared |
| Commission & Settlement Model | Revenue Ops | **REQUIRES FOUNDER OR BUSINESS DECISION** | `20261205:29` & `store.tsx:986` (`0.10`), `VendorWorkspace.tsx:869, 2029, 2123`, `types/index.ts:275-284` (`VendorSettlement`) | Code inspection | Founder brief models **5%**, code/DB hardcodes **10%**; `VendorSettlement` unused; `VendorWorkspace` shows gross subtotal as payout without deducting commission | Commercial mismatch & broken vendor payout expectations if launched unaligned | Lock commission % (`5%` vs `10%`), gateway fee bearer, and payout schedule | Shared |
| Client Routing & Navigation Safety | Core App Shell | **PARTIALLY IMPLEMENTED** | `routes.ts:1-77`, `store.tsx:279-320`, `MobileBottomNav.tsx`, `ErrorBoundary.tsx` | `verify_all_routes_and_renders.tsx` passed `10/10` | `popstate` does not close/sync modal routes (`/orders`, `/account`, `/cart`, `/categories`); `Header.tsx:640` hides cart in mobile drawer for guests; `Footer.tsx:114` dead "Coverage Map" text | Browser Back button can leave modals open; mobile drawer hides cart for guest shoppers | Sync modal open/close state cleanly with History API & clean up mobile drawer/footer links | CTO |
| Vendor Application Submission & Tracker | Vendor Onboarding | **PARTIALLY IMPLEMENTED** | `VendorRecruitmentPage.tsx:18-627`, `store.tsx:913-938` | `verify_e2e_marketplace.ts` (local only) | Submitting to Supabase `vendor_applications`; admin visibility across devices; file upload for cover photo instead of URL-only | Founder cannot see vendor applications submitted on vendors' own phones | Persist applications to Supabase `vendor_applications` + add Supabase Storage photo upload | CTO |
| Vendor Account Provisioning & Workspace Auth | Vendor Portal | **BROKEN** | `updateApplicationStatus` (`store.tsx:940-1011`), `VendorWorkspace.tsx:74-86, 176-195`, `App.tsx:260` | Code inspection | Approval creates no `auth.users`/`profiles` login or setup link; workspace unlocks via public `referenceNumber`/phone/email without password/OTP; `/vendor-workspace` inaccessible when local state empty | Any person knowing a vendor's phone number or ref ID can hijack their store, prices, and orders | Provision real Supabase vendor auth invites on approval & enforce authenticated `user_id` ownership | CTO |
| Vendor Menu Management & Photo Uploads | Vendor Portal | **PARTIALLY IMPLEMENTED** | `VendorWorkspace.tsx:263-347, 1568-1998, 2318-2466`, `store.tsx:1013-1060` | `verify_e2e_marketplace.ts` (create/edit/toggle local) | Persisting to `menu_items`/`menu_item_options`; deleting dishes (no delete button); uploading real files to Supabase Storage instead of 500KB base64 `localStorage` | Base64 images blow out 5MB `localStorage` quota and cannot load on customer devices | Connect menu CRUD to Supabase + Supabase Storage + add `deleteMenuItem` | CTO |
| Vendor Order Lifecycle & Live Alerts | Vendor Operations | **PARTIALLY IMPLEMENTED** | `VendorWorkspace.tsx:1188-1541, 2211-2315`, `store.tsx:1500-1526` | `verify_e2e_marketplace.ts` (local status flow) | Cross-device arrival (Realtime); audio/push/WhatsApp/SMS alerts; desktop table `Decline` button (`1336-1391` omits it); mobile `Pause Store` toggle; concurrency state guards | Vendors miss incoming orders unless staring at the same browser; desktop lacks Reject action | Wire Supabase Realtime + Web Audio + WhatsApp/SMS alert + UI parity fixes | CTO |
| Vendor Storefront Setup & Delivery Controls | Vendor Portal | **PARTIALLY IMPLEMENTED** | `VendorWorkspace.tsx:992-1185`, `store.tsx:1093-1128`, `taxonomy.ts:494-571` | Code inspection & `verify_auth_and_transformation.ts` | Persisting to `vendors` table; `useEffect` sync when non-ID fields update (`150-174`); bank account validation UI | Vendors lose hours/fees/pickup instructions across devices | Wire `vendors` DB updates + bank verification | CTO |
| Vendor Sales Insights & Payout Bank Details | Vendor Portal | **PARTIALLY IMPLEMENTED** | `VendorWorkspace.tsx:869-873, 2004-2203`, `store.tsx:1150-1170` | Code inspection | Real commission deduction on revenue; real SLA calculation (`Fulfilled On Time` hardcoded `'100%'` at `2038-2044`); weekly settlement ledger | Displays misleading `100%` SLA and 100% gross payout figures instead of net after commission | Compute real net proceeds (`subtotal - commission`) and honest SLA metrics from timestamps | CTO |
| Admin Authentication & Role Enforcement | Admin Control | **BROKEN** | `AdminControlCenter.tsx:98-108`, `store.tsx:500-527`, `.env.example:22`, `schema.sql:237, 243, 247` | Code inspection | Real Supabase Auth admin login + `app_metadata` / `is_admin()` RLS; removing client-side `VITE_ADMIN_PIN` (`2026`) | Anyone inspecting the JS bundle sees or brute-forces the client PIN; real DB RLS rejects client-created admin sessions | Move admin login exclusively to Supabase Auth + server role check | CTO |
| Admin Ops Console (Vendors, Orders, Complaints, Refunds, Waitlist) | Admin Control | **PARTIALLY IMPLEMENTED** | `AdminControlCenter.tsx:410-1295`, `WaitlistPage.tsx` | `verify_all_routes_and_renders.tsx` & `verify_e2e_marketplace.ts` | Connecting all 11 tabs to Supabase tables (`vendor_applications`, `vendors`, `launch_waitlist`, `orders`, `complaints`, `refund_records`, `admin_audit_logs`); reading live `serviceAreaFees` on Overview (`516, 526` hardcoded `₦600`/`₦450`) | Founder cannot monitor waitlist signups, approve real vendors, or inspect orders across devices | Connect all Admin Console reads/writes to Supabase via authenticated admin session | CTO |
| Supabase RLS Policies & Data Integrity | Security | **BROKEN** | `schema.sql:208-247`, `20261205:82-107`, `20261206:40-147` | SQL audit across all 3 migration files | Lock `profiles.role`; fix `auth.jwt() ->> 'role' = 'admin'` claims; lock `orders` insert/update; add vendor RLS for `vendors`/`menu_items`; add `is_activated = true` filter on public reads | Direct PostgREST API calls could escalate to `'admin'`, insert fake paid `₦0` orders, or expose unactivated vendors | Author & review hardening migration `202612xx_rls_hardening.sql` before enabling live DB | CTO |
| Vendor-Managed Delivery & Customer Pickup Model | Fulfilment | **IMPLEMENTED AND VERIFIED** | `CartDrawer.tsx`, `VendorWorkspace.tsx:1003`, `OrderTrackerModal.tsx`, `HowItWorksModal.tsx` | Verified across all customer/vendor components | External verification with founding vendors on response times & dispute SLAs | Accurately sets customer expectations with zero fake fleet promises | Keep model as-is; refine `deliveryConditions` copy with first cohort | Shared |
| Public Waitlist Page (`/waitlist`) | Pre-Launch Growth | **PARTIALLY IMPLEMENTED** | `WaitlistPage.tsx:7-268`, `store.tsx:736-755`, `launch_waitlist` (`schema.sql:182-191`) | SSR & route test via `verify_all_routes_and_renders.tsx` | Reading/writing Supabase `launch_waitlist` + duplicate email guard + admin export/CSV | Current waitlist submissions stay in each visitor's own `localStorage` and are never collected centrally | Wire `addWaitlistEntry` to `/rest/v1/launch_waitlist` immediately (quick win) | CTO |
| Technical SEO, Local Metadata & Social Proof | Discoverability | **PARTIALLY IMPLEMENTED** | `index.html:16-64, 91`, `public/robots.txt`, `public/sitemap.xml`, `Footer.tsx` | Verified files & `verify_auth_and_transformation.ts` | SSR/prerendering for vendor stores & categories; replace hotlinked third-party category/editorial images (`constants.ts:74, 87, 100, 124`); add `@chop.ijebuhq` Instagram to Footer & JSON-LD `sameAs` | Pure CSR SPA & query-param URLs (`?store=`) under-index on Google; hotlinked external images risk breakage | Link Instagram `@chop.ijebuhq`, self-host curated images, plan prerendered `/store/:slug` & `/categories/:slug` | Shared |
| Progressive Web App (PWA) & Offline Shell | Mobile / App UX | **IMPLEMENTED BUT NOT VERIFIED** | `manifest.webmanifest`, `public/sw.js`, `public/offline.html`, `vite.config.ts`, `src/lib/pwa.tsx`, `InstallPwaPrompt.tsx`, `PwaUpdateBanner.tsx` | Passed `verify_pwa.ts`, `tsc`, and `vite build` (real mobile devices untested in sandbox) | Real-device HTTPS testing on Android Chrome, iOS Safari (`Add to Home Screen`), macOS Safari (`Add to Dock`), and Desktop Chrome/Edge | Validates standalone install, offline page, and update safety without risking cached payment/auth pages | Test live Vercel HTTPS build on physical Android, iPhone, and MacBook | Shared |
| Dark/Light/System Theme & Accessibility | UI Foundations | **IMPLEMENTED AND VERIFIED** | `theme.tsx`, `index.css:4-90`, `index.html:67-84`, `ThemeToggle.tsx` | SSR & script tests (`tsc` + render checks) | Live Lighthouse contrast/screen-reader audit on physical browsers | Smooth, flash-free light/dark experience across all portals | Run Lighthouse mobile & desktop accessibility audit in Chrome | CTO |
| Production JS Bundle & Code Splitting | Performance | **PARTIALLY IMPLEMENTED** | `vite.config.ts`, `src/App.tsx:1-22`, `vite build` output (`696.78 kB` JS) | Observed `vite build` chunk warning (`> 500 kB`) | `React.lazy()` code-splitting for `VendorWorkspace`, `AdminControlCenter`, `VendorRecruitmentPage`, and modals | All customer visitors download ~2,500 lines of Vendor + ~1,300 lines of Admin JS on first load, slowing Nigerian 3G/4G connections | Split Vendor & Admin views with `React.lazy` + `Suspense` | CTO |
| Live Domain, Supabase & Gateway Provisioning | Infrastructure | **REQUIRES EXTERNAL CONFIGURATION** | `.env.example`, `vercel.json` | Verified absence of `.env` in workspace | Production Supabase project keys, Google OAuth client/redirect URLs, custom domain (`chop.ng` or target domain) DNS/HTTPS, Flutterwave live KYC & webhook secret | Nothing works outside localhost until cloud environment variables & redirects are set | Provision staging + production Vercel & Supabase environments | Shared |

---

## 4. Part 2: Customer Product Audit

### A. First Impression & Positioning
- **Strengths:** Opening `/` clearly states *"Good food, closer to you"* (`Hero.tsx`), immediately frames **Ijebu Ode** and **Ijagun**, explains vendor delivery vs. customer pickup, requires **zero sign-up to browse**, and features a clean 7-second intro overlay (`SketchingIntro.tsx`) that respects `prefers-reduced-motion` (`50-58`) and only runs when unskipped or replayed.
- **Gaps:**
  - Because `approvedVendors` defaults to `[]`, every visitor sees `MarketplaceEmptyState` below `CategoryFilter` (hidden cleanly via `CategoryFilter.tsx:142-144`). However, `MarketplaceEmptyState` invites visitors to sign up as customers or become vendors without surfacing a one-click **"Join Launch Waitlist"** link directly in that hero empty state (waitlist sits only in Footer / Mobile drawer / 404).
  - `Footer.tsx:101-103` leaves `"Coverage Map"` as a dead non-clickable `<span>`.

### B. Food Discovery & Search
- **Strengths:** `FOOD_DISCOVERY_SUGGESTIONS` (`src/lib/constants.ts:283-444`) thoughtfully puts 16 everyday Nigerian staples first (`Jollof Rice`, `White Rice & Stew`, `Fried Rice`, `Ofada Rice`, `Beans & Plantain`, `Rice and Beans`, `Bread & Egg`, `Noodles`, `Spaghetti`, `Yam & Egg`, `Meat Pie`, `Sausage Roll`, `Moi Moi`, `Akara`, `Shawarma`, `Amala & Ewedu`) alongside 4 traditional Ijebu icons (`Ikokore`, `Ebiripo`, `Ojojo`, `Ijebu Garri`). `FOOD_ALIASES` & `EXTRA_FOOD_ALIASES` (`src/lib/taxonomy.ts:32-85`) handle natural spelling variations (`ifokore`, `moin moin`, `shwarma`, `ewa agoyin`).
- **Bugs & Gaps:**
  1. **Cross-Hub Filter Mismatch (`src/lib/taxonomy.ts:297`):** `getPopulatedCategories` filters vendors by strict `v.locationArea === selectedLocation`, whereas `discoverMenuItems` (`332-333`) and `discoverVendors` (`420-421`) allow Ijebu Ode vendors that deliver to Ijagun. Thus, an Ijebu Ode kitchen delivering to TASUED/Ijagun appears in search results, yet its category can disappear from the Ijagun category directory.
  2. **Client-Only In-Memory Search:** No database query exists; search disappears when `approvedVendors` is not populated in the current browser's `localStorage`.
  3. **No Dedicated Category Routes or Live Autocomplete:** `/categories` opens an inline directory modal/section rather than indexable `/categories/:slug` landing pages; typing in the search bar filters inline without a predictive dropdown.

### C. Customer Account & Authentication
- **What Works (in Code when Supabase Configured):**
  - Unified email/password + Google OAuth entry (`AuthModal.tsx`), password visibility toggle, inline password requirements (`8+ chars, 1 letter, 1 number`), password reset email, email resend confirmation screen, offline detection, 12s timeout guard, and onboarding screens (*"What should we call you?"* + *"What do you enjoy eating?"*).
- **Bugs & Gaps:**
  1. **OAuth PKCE Flow Unsupported (`supabase.ts:498-505`):** `handleOAuthOrRecoveryCallback` parses only URL hash `#access_token=...`. Modern Supabase Auth defaults to PKCE (`?code=...`), which would silently return `{ type: 'none' }` and fail to sign Google users in unless implicit flow is manually forced or PKCE code exchange is added.
  2. **Username Self-Collision (`supabase.ts:408-424`):** `check_username_available` SQL RPC does not accept `excludeUserId`, causing `AuthModal` to reject a user's own handle if they revisit identity onboarding.
  3. **`auth_providers` Metadata Stale on Account Linking:** Signing in via Google onto an existing verified email account never appends `'google'` to `profiles.auth_providers`.
  4. **Customer Dashboard Illusion of Persistence (`CustomerAccountModal.tsx`):** Profile name/username/preferences write to Supabase `profiles`, **but** Saved Addresses (`customer_addresses` table unused), Favourite Kitchens (no DB table), Saved Meals (no DB table), and Order History (`orders` table unused) **only save to browser `localStorage`**. Clearing Safari/Chrome cache or signing in on a laptop wipes a customer's addresses, favourites, and history.
  5. **URL Default Tab Bug (`store.tsx:656`):** `initialRoute.initialModal === 'orders' ? 'orders' : 'orders'` causes `/account` and `/profile` to open on the `Orders` tab rather than `Saved` or `Settings`.

### D. Cart, Checkout & Guest Experience
- **Guest Flow Verdict:** A customer can browse, add to cart, checkout, and reach order tracking without creating an account (`customerId: guest_${Date.now()}`). Post-order conversion prompt exists cleanly in `OrderTrackerModal.tsx:385-408`.
- **Critical Defects Blocking Real Orders:**
  1. **Broken Multi-Vendor Cart Handling (`store.tsx:1349-1371`, `CartDrawer.tsx:38, 199`):** `StorefrontModal` filters the mini-bag per vendor (`storeCartItems`), giving the appearance of per-store carts. However, `addToCart()` never prevents mixing two kitchens into `cart`, and `placeOrder()` sends **the entire `cart` array** to `cart[0].vendorId`! A customer could add jollof from Kitchen A and shawarma from Kitchen B, and Kitchen A receives both items.
  2. **Stale Profile Prefill (`CartDrawer.tsx:64-66`):** `CartDrawer` stays mounted in `App.tsx`, initializing `customerName`, `customerPhone`, and `customerEmail` once via `useState`. If auth restores asynchronously after mount or the user signs in mid-session, checkout inputs stay empty.
  3. **Zero Backend Order Submission (`store.tsx:1482-1491`):** `placeOrder` never writes to Supabase `orders`, validates menu prices server-side, checks inventory/vendor status against live DB state, or protects against double-taps beyond local `isSubmitting` React state.
  4. **Missing Minimum Order, Delivery `directions` Field, and Hub Fee Sync (`store.tsx:1400-1402`):** `StoreContext.deliveryFee` ignores `pickup` (`₦0`) and `vendorDeliveryFee` overrides (though `CartDrawer` calculates them correctly); `directions` has no checkout input field despite existing in the data model.

---

## 5. Part 3: Vendor Product Audit

### A. Vendor Onboarding (`VendorRecruitmentPage.tsx`)
- **What Exists:** Mobile-friendly recruitment pitch (*"Your food deserves a bigger audience"*) + structured application form collecting business/owner names, phone, email, business type (`VENDOR_TYPES`), hub, street, landmark, description, food categories, fulfilment options (`both` / `delivery` / `pickup`), fulfilment terms, hours, and optional photo URL + a local Application Status checker.
- **What Breaks in the Real World:**
  1. **No Cross-Device Submission:** Submitting an application only writes to `localStorage` (`store.tsx:927`). Founders will never receive applications submitted by restaurant owners in Ijebu Ode or TASUED.
  2. **Zero Account Provisioning:** When Admin approves an application (`store.tsx:958-1002`), no Supabase Auth user is created, no `vendors.user_id` is linked, and no onboarding setup link / password setup email is sent.
  3. **Photo Upload Missing on Application:** Applicants only get a plain `<input type="url">` text box (`VendorRecruitmentPage.tsx:41`), which most small bukka/suya vendors cannot fill without taking a photo from their phone camera/gallery.

### B. Vendor Dashboard & Store Operations (`VendorWorkspace.tsx`)
- **UI Strengths:** Practical 6-tab layout (`Overview`, `Orders`, `Menu`, `Store`, `Settlements`, `Insights`), intuitive 5-step launch readiness checklist (`computeVendorLaunchChecklist`), quick inline price editor, `In Stock / Sold Out` toggle, dedicated mobile bottom navigation dock, and clear pickup/delivery fields.
- **Critical Functional Gaps:**
  1. **Unauthenticated Workspace Takeover Vulnerability (`VendorWorkspace.tsx:176-195`):** If `currentUser` isn't matched, the workspace gate unlocks for *anyone* who types the vendor's `referenceNumber`, `email`, or public business `phone`—with **no password, OTP, or Supabase session check**.
  2. **Cannot Receive Real Orders (`VendorWorkspace.tsx:198`):** Filters local `orders` state only. Zero Supabase Realtime listener, polling, audio chime, browser push notification, WhatsApp webhook, or SMS alert. A busy kitchen on a Tecno/Infinix smartphone will never know an order arrived.
  3. **Menu Photo Bloat & Missing Delete (`VendorWorkspace.tsx:328-347`):** Uploading a dish photo stores a base64 `data:` URI up to 500 KB inside `localStorage` (`chop_menu_items_v1`) instead of Supabase Storage, which fails cross-device and quickly hits browser `5 MB` quota. There is also **no delete menu item button** (`deleteMenuItem` does not exist).
  4. **Desktop & Mobile Parity Bugs:**
     - Desktop order table (`VendorWorkspace.tsx:1336-1391`) has `Accept` for pending orders **but omits the `Decline` button** (which only appears in mobile cards and the Details modal).
     - Mobile header (`383-439`) exposes `Open/Closed` toggle **but omits `Pause Orders`** (sidebar only).
     - Store form state (`150-174`) syncs only on `[activeVendor?.id]`, risking stale inputs after external edits.
  5. **Inaccurate Analytics & Missing Settlements:** `Net Revenue` (`869-873`) and `Total Payouts Due` (`2029`) sum `order.subtotal` without subtracting CHOP's commission, and `Fulfilled On Time` (`2038-2044`) is hardcoded to `'100%'`. `VendorSettlement` (`types/index.ts:275-284`) is completely unimplemented.

---

## 6. Part 4: Admin & Marketplace Control Audit (`AdminControlCenter.tsx`)

- **UI Scope:** Comprehensive 11-tab desktop sidebar + compact mobile strip (`Overview`, `Applications`, `Vendors`, `Customers`, `Categories`, `Orders`, `Complaints`, `Refunds`, `Service Areas`, `Waitlist`, `Audit Trail`).
- **Operational Reality:**
  1. **Broken Admin Security Model (`AdminControlCenter.tsx:98-108`):** Authenticates against client-bundled `VITE_ADMIN_PIN` (default `'2026'`), creating a client-only `adm_*` session without calling Supabase Auth. Consequently, every SQL RLS policy checking `auth.jwt() ->> 'role' = 'admin'` will block real database queries.
  2. **All Data Isolated to One Browser:** Pending applications, waitlist signups, active orders, derived customers, complaints, and refunds all read `localStorage`. Founders cannot approve a vendor from a laptop if the vendor applied on their own phone.
  3. **Developer/SQL Dependencies Still Needed for Operations:**
     - Editing commission rate (`0.10` hardcoded in `store.tsx:986`; zero Admin UI).
     - Adding, editing, or hiding food categories (`FOOD_CATEGORIES` static constant).
     - Expanding service areas beyond `ijebu-ode` / `ijagun` (hardcoded union type + Postgres enum).
     - Deleting menu items or permanently removing rejected/test vendor records.
     - Viewing or triggering vendor bank settlements.
     - **Minor UI Bug:** `AdminControlCenter.tsx:516, 526` hardcode `"Base Delivery: ₦600"` and `"Base Delivery: ₦450"` on the Overview hub cards instead of reading live `serviceAreaFees`.

---

## 7. Part 5: Payments & Commercial Revenue Model Audit (Flutterwave)

### 7.1 Technical Payment Readiness
- **Implemented:** `PaymentMethod` union (`'paystack' | 'flutterwave' | 'cash_on_delivery'`) in `src/types/index.ts`, SQL `orders` enum (`schema.sql:25-26`), `refund_records` table (`20261205:65-79`), and placeholder keys (`VITE_FLUTTERWAVE_PUBLIC_KEY`, `VITE_PAYSTACK_PUBLIC_KEY`) in `.env.example`.
- **Missing (0% Built):**
  - Checkout (`CartDrawer.tsx:71`) hardcodes `paymentMethod = 'cash_on_delivery'` ("Pay on Delivery / Collection").
  - **Zero** Flutterwave Inline/Standard checkout initialization in `src/`.
  - **Zero** `supabase/functions/` webhook endpoint (`verif-hash` signature verification + `GET /v3/transactions/:id/verify` idempotent verification).
  - **Zero** `payment_transactions` ledger table, `order.commission_amount`, `order.gateway_fee`, `order.vendor_payout_amount`, `vendors.flutterwave_subaccount_id`, refund API triggers, chargeback dispute tracking, or duplicate reference constraints (`UNIQUE (payment_reference)` is missing on `orders`!).

### 7.2 Commercial Model Evaluation: 5% vs 10% Commission & Gateway Fees
Notice an active **mismatch** in the codebase: `supabase/migrations/20261205_marketplace_extensions.sql:29` and `src/lib/store.tsx:986` default `commission_rate` to **`0.10` (10%)**, while the Founder/CTO commercial brief proposes **`5%` on the food subtotal**.

Using an illustrative **₦5,000 food order** (+ e.g. ₦600 vendor delivery fee = ₦5,600 customer payment):

| Commercial Line Item | Model A: 5% Commission (Merchant Absorbs Gateway) | Model B: 5% Commission + Customer Service/Processing Fee | Model C: 10% Commission (`schema` default) |
|---|---|---|---|
| Food Subtotal | ₦5,000 | ₦5,000 | ₦5,000 |
| Vendor Delivery Fee (separate) | ₦600 | ₦600 | ₦600 |
| Customer Checkout Service Fee | ₦0 | ~₦150 (explicit small service fee) | ₦0 |
| **Total Paid by Customer** | **₦5,600** | **₦5,750** | **₦5,600** |
| Est. Flutterwave Fee (~1.4% local card/bank transfer; verify live contract) | ~₦78 (1.4% of ₦5,600) | ~₦81 (covered by service fee) | ~₦78 |
| CHOP Gross Commission on Food (`% × ₦5,000`) | ₦250 (5%) | ₦250 (5%) | ₦500 (10%) |
| **CHOP Net Margin After Gateway Fee** | **~₦172 (~3.4% effective)** | **~₦319** | **~₦422 (~8.4% effective)** |
| **Vendor Food + Delivery Proceeds** | **₦4,750 + ₦600 = ₦5,350** | **₦4,750 + ₦600 = ₦5,350** | **₦4,500 + ₦600 = ₦5,100** |

**CTO Financial & Operational Assessment:**
1. **Do NOT apply commission to delivery fees** when delivery is fulfilled by the vendor—that keeps delivery pricing honest and avoids penalizing kitchens serving Ijagun/outskirts.
2. **Gateway Fee Erosion Risk at 5%:** On smaller TASUED student meals (₦1,500–₦2,500), 5% gross commission is only **₦75–₦125**, while Flutterwave local processing (~1.4%) + transfer payout stamp/NIP fees (₦10–₦50 per bank transfer) can leave CHOP **break-even or negative per order** if CHOP absorbs payment fees and sends daily payouts.
3. **Subaccount Split vs. Platform Collect & Weekly Batch Payout:**
   - *Flutterwave Split Subaccounts* reduce escrow liability (money routes straight to vendor's subaccount minus CHOP's fee), **but** require collecting BVN/KYC/bank details upfront from informal bukkas and street sellers (high onboarding friction) and complicate full/partial refunds when a vendor cancels or runs out of food after payment.
   - *Practical Launch Model for CHOP (Two-Founder Pre-Launch):* Keep **5% commission as an explicit Founding Cohort rate** (with DB `commission_rate` configurable per vendor for future 8–10% standard tier), charge a **transparent flat or tiered checkout fee (or keep Pay-on-Delivery / Verified Bank Transfer on launch pilot + Flutterwave online for verified vendors)**, and batch verified Flutterwave payouts **weekly on Mondays** (matching `VendorWorkspace.tsx:2199` copy) via reconciled ledger entries so refunds/disputes can be deducted before payout rather than chasing vendors.

---

## 8. Part 6: Delivery & Fulfilment Operations Audit

- **Verified Model Purity:** Across `VendorRecruitmentPage`, `VendorWorkspace`, `CategoryFilter`, `StorefrontModal`, `CartDrawer`, `OrderTrackerModal`, `HowItWorksModal`, and `store.tsx`, **100% of user-facing copy reflects Vendor-Managed Delivery and Customer Pickup**. There are zero CHOP riders, zero rider assignment entities, and zero fake GPS maps.
- **Minor Code Hygiene Note:** Internal enum value `'ready_for_pickup'` (`types/index.ts:176`, `schema.sql:20`) is reused for packaged delivery orders prior to dispatch (`OrderTrackerModal.tsx:12, 21` displays *"Waiting for vendor delivery dispatch"* when `fulfillmentType === 'delivery'`). Works cleanly in UI, though an eventual additive enum `ready_for_dispatch` or normalized label map reduces developer confusion.
- **Operational Recommendations:**
  - Require vendors offering delivery to keep an active dispatch phone/WhatsApp number visible once an order reaches `out_for_delivery`.
  - Allow customers to leave `deliveryDetails.directions` (present in types, missing input in `CartDrawer.tsx:437-480`)—crucial in Ijagun hostels and Ijebu Ode streets without formal house numbers.

---

## 9. Part 7: Authentication, Security & Data Integrity Audit

| Severity | Finding | Evidence | Real-World Impact |
|---|---|---|---|
| **CRITICAL** | Unprotected `orders` RLS (`INSERT WITH CHECK (true)` & vendor `FOR ALL`) | `supabase/schema.sql:239-244` | Anyone with the public `VITE_SUPABASE_ANON_KEY` can `POST /rest/v1/orders` with `total: 0`, `payment_status: 'verified'`, or arbitrary items/statuses; a vendor's `FOR ALL` policy lets a vendor delete orders or alter `total`/`payment_status`. |
| **CRITICAL** | `profiles.role` Privilege Escalation | `20261206:60-68`, `schema.sql:34` | `Users update own profile` checks only `auth.uid() = id`, with no column guard preventing a user from sending `PATCH /rest/v1/profiles` with `{ "role": "admin" }` or `{ "role": "vendor" }`. |
| **CRITICAL** | Admin Auth Gate Uses Client-Side PIN (`VITE_ADMIN_PIN || '2026'`) & Broken JWT RLS Claim | `AdminControlCenter.tsx:100`, `.env.example:22`, `schema.sql:237, 243, 247` | Any user can read the bundled PIN from client JS or spoof local state; conversely, standard Supabase users lack top-level JWT `role = 'admin'` (`authenticated` is set by GoTrue), causing admin DB RLS policies to reject legitimate admins. |
| **CRITICAL** | Passwordless Vendor Workspace Unlock | `VendorWorkspace.tsx:176-195` | Any person who enters a kitchen's public phone number, email, or `CHP-APP-*` reference gains full vendor dashboard access (menu, prices, orders, bank details). |
| **HIGH** | Missing Vendor Mutation RLS Policies | `supabase/schema.sql:208-247` | RLS is enabled on `vendors`, `menu_items`, `menu_item_options`, `vendor_applications`, and `launch_waitlist`, yet **no `INSERT`/`UPDATE`/`DELETE` policies exist for vendors** on `vendors`/`menu_items`/`menu_item_options`, nor `SELECT` policies for admins on `vendor_applications` and `launch_waitlist`. Wiring frontend to DB directly today will fail with `403`/`42501` RLS errors. |
| **HIGH** | Unactivated Vendors Exposed by Public `vendors` RLS | `schema.sql:225`, `20261205:22` | `Public read approved vendors` checks only `is_verified = true`, missing `AND is_activated = true`. Incomplete kitchens could be queried directly via REST before completing setup. |
| **HIGH** | Multi-Vendor Cart Cross-Contamination | `store.tsx:1349-1371, 1425` | `addToCart` silently mixes vendors while `placeOrder` assigns the entire cart to `cart[0].vendorId`. |
| **HIGH** | No Server-Side Payment Verification or `UNIQUE (payment_reference)` | `schema.sql:175-176`, `src/lib/` | Missing webhook verification and unique transaction index invites spoofed payment confirmation and replay attacks once online checkout is added. |
| **MEDIUM** | OAuth PKCE `?code=` Unhandled + Onboarding Username Self-Collision | `supabase.ts:498-505, 408-424` | Google OAuth fails under Supabase PKCE default; `check_username_available` flags a user's own handle as taken if re-checked. |
| **MEDIUM** | Base64 Image Storage in `localStorage` | `VendorWorkspace.tsx:336-345` | Storing `<=500 KB` data URIs in client storage breaks cross-device viewing and exhausts storage quota quickly. |
| **LOW** | Dev Local-Auth Fallback & Publicly Exposed PII Fallback Email | `supabase.ts:664-703`, `CartDrawer.tsx:127` | Local auth hashes with SHA-256 cleanly when Supabase isn't configured, though real deployment must verify `isSupabaseConfigured === true`; guest fallback email (`${phone}@customer.chop.ng`) should remain nullable in `orders` rather than synthetic. |

---

## 10. Part 8 & Part 9: SEO, Discoverability & PWA Audit

### Technical SEO (`index.html`, `robots.txt`, `sitemap.xml`)
- **What Works:** Accurate `en_NG` Open Graph tags, `NG-OG` geo tags, honest Organization + WebSite JSON-LD (`index.html:34-64`), `robots.txt` blocking `/admin` (`Disallow: /admin`), dynamic `noindex, nofollow` on `admin-control` and `not-found` (`App.tsx:70-76`), and honest pre-launch `sitemap.xml` (`/` and `/waitlist` only).
- **SEO Gaps Before/At Launch:**
  1. **Single-HTML Client-Side Rendering:** Every page shares the static `<title>` and `<meta description>` of `index.html`; vendor stores (`?store=<slug>`) and categories (`?category=<slug>`) live in query parameters rather than clean indexable URLs (`/store/:slug`, `/categories/:slug`) with SSR/prerendered HTML + per-page `<title>`, canonical links, and `Restaurant`/`Menu` schema.org markup once real vendors go live.
  2. **Hotlinked External Dish Images (`src/lib/constants.ts:74, 87, 100, 124, 215, 227, 238, 250`):** Uses third-party WordPress/Google image URLs (`kikifoodies.com`, `lh3.googleusercontent.com`, `encrypted-tbn0.gstatic.com`), risking `403` hotlink blocks, bandwidth penalties, and copyright uncertainty.
  3. **Missing Official Instagram Link (`https://www.instagram.com/chop.ijebuhq/`):** Provided by founder during this audit; not yet present in `Footer.tsx` or `index.html` JSON-LD `sameAs` array (to be added in code Phase 1 after audit freeze).

### PWA Implementation (`manifest.webmanifest`, `public/sw.js`, `src/lib/pwa.tsx`)
- **Technical Status:** Manifest (`#141414` theme, `#F7F6F2` background, `standalone`, `id: "/"`, `start_url: "/"`, `scope: "/"`), 5 generated CHOP PNG icons (`32`, `180`, `192`, `512`, maskable `512`), `vite.config.ts` build precache injector (`dist/sw.js` verified precaching `/assets/*.css` and `/assets/*.js` while strictly bypassing `/auth`, `/rest`, `/storage`, `/functions`, `/api`, `supabase`, `paystack`, `flutterwave`, `Authorization`), branded `/offline.html`, `vercel.json` SW `no-cache` + manifest MIME headers, smart 18s+engagement install timing with 21-day cooldown, platform-specific iOS Safari 4-step / macOS Safari `Add to Dock` / Chromium `beforeinstallprompt` handling, and checkout-safe `SKIP_WAITING` update banner are **all implemented and verified in build/unit tests (`verify_pwa.ts`)**.
- **Remaining Verification:** Physical-device HTTPS testing on Android Chrome, iOS Safari (`Share -> Add to Home Screen`), macOS Safari (`File -> Add to Dock`), and Desktop Chrome/Edge could not be executed in the local sandbox.

---

## 11. Part 10 & Part 11: Performance, Responsiveness & Real-World Marketplace Readiness

### Technical Quality & Non-Destructive Checks Observed
- **TypeScript (`npx tsc --noEmit`):** Exited `0` during this audit (zero type errors).
- **Prior Verification Run (post-PWA implementation, unchanged code since):** `npm run build` (`vite v6.4.6`) succeeded cleanly; `verify_pwa.ts`, `verify_taxonomy.ts`, `verify_e2e_marketplace.ts`, `verify_auth_and_transformation.ts`, and `verify_all_routes_and_renders.tsx` (`10/10` routes, zero hook errors, zero blank screens) all passed cleanly.
- **Bundle Performance Risk:** `dist/assets/index-DA22SjL0.js` is **`696.78 kB` minified (`166.87 kB` gzip)** because `VendorWorkspace.tsx` (~2,500 lines), `AdminControlCenter.tsx` (~1,300 lines), `VendorRecruitmentPage.tsx`, and all modals are imported eagerly in `App.tsx`. First-time shoppers on Nigerian 3G/budget Android devices download Admin and Vendor tools unnecessarily.
- **Responsive Layout Notes:** `MobileBottomNav` + `Header` + `CategoryFilter` + `VendorWorkspace` + `AdminControlCenter` implement dedicated mobile vs. desktop navigation; minor functional parity gaps remain (`Decline` missing on desktop vendor order table; `Pause Store` missing in mobile vendor header; `popstate` doesn't sync modal URLs).

### Real-World Operating Readiness (Ijebu Ode & Ijagun)
1. **Supply Onboarding Reality:** Local bukkas, suya spots, and student-area shawarma stands operate via WhatsApp and phone calls. Requiring manual laptop logins without instant WhatsApp/SMS notifications on new orders will cause missed orders and immediate vendor churn.
2. **Customer Support & Trust Channel:** There is **no public support contact** (WhatsApp support link or helpline number) in Header, Footer, or Checkout—customers facing a late delivery or failed payment only have a post-order local complaint form inside `OrderTrackerModal`.
3. **Unvalidated Market Assumptions Requiring Founder Field Testing:**
   - Do founding vendors prefer **Pay on Delivery / Bank Transfer** or **Flutterwave online payment** during the first 10-kitchen pilot?
   - What delivery radius and delivery fee range do Ijebu Ode central kitchens vs. Ijagun/TASUED kitchens consider sustainable?
   - Will vendors reliably open a web PWA tab daily without a dedicated WhatsApp ping?

---

## 12. Key Founder/CTO Decisions Required & Launch-Readiness Conclusion

**Decisions Needed Before Writing Launch Backend Code:**
1. **Commission Percentage:** Confirm **5%** (Founding Partner launch rate, overriding `0.10` in DB/code) vs **10%**.
2. **Payment Method at Pilot Launch:** Launch with **Cash / Transfer on Delivery** only during closed 5–10 kitchen pilot, OR launch **Flutterwave Online + Pay on Delivery** from Day 1.
3. **Gateway Fee Allocation:** Who absorbs Flutterwave's ~1.4% transaction fee (customer service fee vs. CHOP margin vs. split)?
4. **Vendor Payout Timing:** **Monday Weekly Batch Settlement** (already stated in `VendorWorkspace.tsx:2199`, simpler refund protection) vs. **Flutterwave Subaccounts** (higher KYC friction upfront).
5. **Customer Support Channel:** Dedicated CHOP WhatsApp Business / support line to publish in Order Tracker, Checkout, and Footer.

**Conclusion:** CHOP's interface, brand positioning, food taxonomy, pre-launch honesty, and PWA shell provide a strong foundation, **but real marketplace infrastructure (Supabase data persistence, RLS security hardening, real vendor/admin auth, live order notifications, single-vendor cart protection, and payment verification) is currently unbuilt in `store.tsx` and `supabase/functions/`**. Completing the P0 and P1 workstreams in `CHOP_CTO_IMPLEMENTATION_ROADMAP.md` turns this well-crafted frontend into a secure, functioning marketplace ready for Ijebu Ode and Ijagun's founding kitchens and first orders.
