# CHOP — CTO Implementation Roadmap

**Prepared for:** CHOP Co-Founders (CTO & Founder / CEO)  
**Scope:** Engineering, Database, Security, Payments, SEO & Launch Operations Roadmap  
**Baseline:** Audit of `/Users/abdul-jnr/Desktop/chop-ijebu` (`CHOP_PRELAUNCH_PRODUCT_AUDIT.md`)  
**Principle:** Ship a rock-solid, secure marketplace for the first 5–15 real kitchens in Ijebu Ode & Ijagun before adding feature complexity.

---

## 1. CTO Executive Briefing

### Where We Stand Today
1. **What Is Solid:** Customer UI/UX (`Outfit` + `Plus Jakarta Sans`, light/dark theme), pre-launch empty states, Ijebu/Nigerian food discovery taxonomy (`11` categories + local synonyms), vendor-delivery/customer-pickup domain purity, Supabase Auth REST client (`src/lib/supabase.ts` for customer signup/login/Google/profile), and PWA build foundation (`manifest.webmanifest`, icons, safe static `sw.js`, `/offline.html`).
2. **Why We Cannot Launch Yet:** Everything outside customer profile auth (`waitlist`, `vendor_applications`, `vendors`, `menu_items`, `orders`, `complaints`, `refund_records`, `customer_addresses`, `favourites`, `audit_logs`) is stored **only in browser `localStorage`** via `src/lib/store.tsx`. No `supabase/functions/` exist, Flutterwave is unimplemented, RLS policies contain critical privilege-escalation and forged-order gaps, and vendors can currently enter workspaces without a password using public phone/reference data.
3. **Core Engineering Strategy:** Keep our zero-bloat React 19 + Vite + Supabase architecture—do **not** rebuild the UI. Replace `localStorage` primary persistence in `StoreProvider` with real Supabase REST/Realtime queries + a tiny set of security-critical **Supabase Edge Functions** (`create-order`, `flutterwave-init`, `flutterwave-webhook`, `admin-approve-vendor`, `notify-order`).

---

## 2. Founder & CTO Business Decisions Required (Lock Before Coding)

| # | Decision Topic | Options to Choose | Engineering / Financial Impact | Recommended Launch Call |
|---|---|---|---|---|
| **D1** | **Commission Rate** | **5%** founding rate vs **10%** (`schema`/code default currently `0.10`) | Controls `vendors.commission_rate`, order ledger math, and vendor insight payouts | Lock **5%** for Founding Cohort (`commission_rate` configurable per vendor in DB) |
| **D2** | **Gateway Fee Bearer** | **Customer service fee** vs **CHOP absorbs** | At 5% on a ₦2,000 student meal (₦100 gross), absorbing ~₦28–₦78 gateway + transfer fees erodes margin near zero | Pass transparent small processing/service fee on online payments, or set minimum order `₦1,000+` |
| **D3** | **Day-1 Payment Modes** | **Pay on Delivery/Collection + Flutterwave** vs **Flutterwave-first** vs **Pay-on-Delivery Pilot** | Flutterwave requires live CAC/KYC, webhook Edge Function, and settlement ledger; COD-only launches faster for closed 5-vendor beta | Launch closed pilot on **COD / Verified Kitchen Transfer** while finalizing Flutterwave KYC, then enable **Flutterwave** for public launch |
| **D4** | **Vendor Payout Model** | **Weekly Monday Batch Payout** vs **Flutterwave Split Subaccounts** | Batch payouts require simpler vendor onboarding (`bank_details`) and protect refunds cleanly; subaccounts require full vendor KYC before listing | Use **Weekly Batch Settlement** (`VendorSettlement` ledger) at launch |
| **D5** | **Admin & Support Channels** | Dedicated **WhatsApp Business number** + Admin email(s) | Needed for order alerts, vendor onboarding support, and live customer dispute links | Set up official WhatsApp Business line + publish in Checkout, Order Tracker, and Footer |
| **D6** | **Git & Environment Sync** | Reconcile `/Users/abdul-jnr/Desktop/chop` (`actual-chop-app`) and `/Users/abdul-jnr/Desktop/chop-ijebu` + link `@chop.ijebuhq` Instagram | Prevents lost work; ensures production `.env` keys live safely in Vercel & Supabase Secrets | Sync repo immediately (`actual-chop-app`), configure staging Supabase project |

---

## 3. Recommended Architecture & Database Blueprint

### 3.1 Frontend Service Layer Refactor
Preserve `useStore()` hooks across components so existing UI stays intact, while splitting `src/lib/store.tsx` (~1,783 lines) into focused backend modules:
- `src/lib/services/marketplaceService.ts` — public reads (`service_areas`, `food_categories`, active & verified `vendors`, available `menu_items` + `menu_item_options`).
- `src/lib/services/orderService.ts` — calls `create-order` Edge Function, subscribes to Supabase Realtime `orders`, handles customer cancellation (`pending_acceptance` only) & vendor status transitions.
- `src/lib/services/vendorService.ts` — vendor applications (public submit + secure lookup), authenticated vendor menu CRUD, photo uploads to Supabase Storage, store settings & payout history.
- `src/lib/services/adminService.ts` — authenticated admin reads across `vendor_applications`, `vendors`, `launch_waitlist`, `orders`, `complaints`, `refund_records`, `vendor_settlements`, and `admin_audit_logs`.
- `src/lib/services/customerDataService.ts` — syncs `customer_addresses`, `customer_favorites` (vendors & meals), and `profiles` with optimistic UI + error toast rollback.

### 3.2 Required Additive SQL Migration (`supabase/migrations/202612xx_launch_readiness.sql`)
1. **Admin Helper & Role Protection:**
   - Trigger on `profiles` preventing non-`service_role` callers from modifying `role`.
   - `public.is_admin()` (`SECURITY DEFINER`, checks `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'` OR verified `profiles.role = 'admin'`).
   - Replace broken `auth.jwt() ->> 'role' = 'admin'` across all policies with `public.is_admin()`.
2. **Complete RLS Coverage:**
   - `vendors`: Public `SELECT` requires `is_verified = true AND is_activated = true`; Vendor `SELECT`/`UPDATE` own row (`user_id = auth.uid()`, blocking edits to `is_verified` & `commission_rate` via trigger); Admin `FOR ALL` (`is_admin()`).
   - `menu_items` & `menu_item_options`: Public `SELECT` requires `is_available = true` AND parent vendor `is_verified AND is_activated`; Vendor `INSERT/UPDATE/DELETE` own items; Admin `FOR ALL`.
   - `orders`: Restrict `INSERT` so public client cannot forge `payment_status = 'verified'` or arbitrary totals (ideally route all order creation through `create-order` Edge Function using `service_role`, or validate totals in DB trigger). Replace vendor `FOR ALL` with explicit `SELECT` + `UPDATE` status-only trigger; grant guest lookup via secure RPC `(p_order_number, p_lookup_token)`.
   - `vendor_applications`, `launch_waitlist`: Keep `INSERT` open with basic rate/input constraints; grant `SELECT/UPDATE` to `is_admin()`; provide secure status lookup RPC `(p_reference_number, p_phone)` returning non-PII status only.
3. **New Tables & Columns:**
   - `customer_favorites (user_id, vendor_id, menu_item_id, created_at)` with `auth.uid() = user_id` RLS.
   - `orders` extensions: `idempotency_key TEXT UNIQUE`, `guest_tracking_token TEXT`, `commission_rate NUMERIC(4,2)`, `commission_amount INTEGER`, `gateway_fee INTEGER`, `vendor_payout_amount INTEGER`, `UNIQUE(payment_reference)` (where not null).
   - `payment_transactions` & `vendor_settlements` tables for reconciliation and Monday payout batches.
   - Update `check_username_available(p_username TEXT, p_exclude_user_id UUID DEFAULT NULL)` to exclude the caller's own ID.
4. **Supabase Storage Buckets:**
   - Public-read buckets `vendor-media` and `menu-images` (`max 2 MB`, MIME `image/jpeg|png|webp`), write-restricted to authenticated folder `${auth.uid()}/...` (and public application bucket `application-photos` for onboarding uploads).

### 3.3 Required Supabase Edge Functions (`supabase/functions/`)
1. **`create-order`:** Validates vendor (`is_verified && is_activated && isOpen && !isPaused`), validates fulfilment & area, **re-calculates `subtotal`, options `price_delta`, `delivery_fee`, and `total` strictly from DB `menu_items`**, enforces `idempotency_key`, inserts order + initializes Flutterwave payment if chosen, triggers vendor notification.
2. **`flutterwave-webhook`:** Verifies `verif-hash` header against `FLW_WEBHOOK_SECRET`, calls Flutterwave `GET /v3/transactions/{id}/verify`, verifies `currency === 'NGN'`, `amount >= expected_total`, and `status === 'successful'`, atomically marks `payment_status = 'verified'` and logs `payment_transactions` (strictly idempotent).
3. **`admin-approve-vendor`:** Requires `is_admin()` JWT; updates `vendor_applications`, inserts `vendors`, provisions or links vendor Supabase Auth user (`auth.admin.inviteUserByEmail` or recovery setup link) with `role = 'vendor'`, and logs `admin_audit_logs`.
4. **`notify-order`:** Sends WhatsApp Cloud API / Termii SMS alert to the vendor phone on new `pending_acceptance` orders and alerts admin if unaccepted after `X` minutes.

---

## 4. Prioritised Task Backlog (`P0` – `P3`)

### P0 — Critical Launch Blockers (Must Complete Before Real Users)

#### `P0-1`: Migrate Core Marketplace State from `localStorage` to Supabase `[Independent]`
- **Description:** Connect `service_areas`, `food_categories`, `vendors`, `menu_items`, `menu_item_options`, `launch_waitlist`, `vendor_applications`, `orders`, `complaints`, `refund_records`, and `admin_audit_logs` to Supabase PostgreSQL instead of browser `localStorage`.
- **User / Business Problem:** Data created on one phone/computer (waitlist signups, vendor applications, menus, orders) is currently invisible on every other device.
- **Expected Outcome:** True multi-user marketplace across all devices in Ijebu Ode and Ijagun with graceful offline/network error messaging.
- **Technical Requirements:** Build Supabase data repositories; replace `localStorage` source-of-truth in `src/lib/store.tsx` while keeping `cart` (`chop_cart_v1`) and `theme` (`chop_theme_preference_v1`) local; load initial marketplace catalog on boot with loading skeletons.
- **Backend & DB Dependencies:** Supabase project provisioned, `.env` keys set in Vercel, `schema.sql` + `20261205` + `20261206` + `P0-2` RLS migration applied.
- **Acceptance Criteria:** Submitting `/waitlist` on Mobile Browser A appears in Admin Console on Desktop Browser B; approving a vendor on Admin Desktop makes their store visible on Customer Mobile; zero fake seed data inserted.
- **Testing Requirements:** Integration test suite verifying round-trip CRUD against staging Supabase + offline error UI test.
- **Owner:** CTO | **Complexity:** Large

#### `P0-2`: Harden Database RLS, Fix `profiles.role` Escalation & Replace Client Admin PIN `[Independent]`
- **Description:** Apply security-hardening migration and migrate Admin authentication from client-side `VITE_ADMIN_PIN` (`2026`) to real Supabase Auth + `is_admin()`.
- **User / Business Problem:** Any attacker can currently escalate `profiles.role` to `'admin'`, read the client-bundled PIN `'2026'`, or insert forged `₦0` paid orders directly against Supabase REST.
- **Expected Outcome:** Zero privilege-escalation vectors; only server-assigned admins (`app_metadata` / DB check) pass admin RLS policies.
- **Technical Requirements:** Add `profiles.role` immutability trigger, `public.is_admin()` helper, complete vendor/menu/waitlist/application RLS policies, and `is_activated = true` filter on public `vendors` & `menu_items` `SELECT`. Update `AdminControlCenter.tsx` to use Supabase email/password sign-in verifying `profile.role === 'admin'`.
- **Backend & DB Dependencies:** `202612xx_launch_readiness.sql` applied; founder admin account granted `role = 'admin'` via SQL/service script.
- **Acceptance Criteria:** Direct `PATCH /rest/v1/profiles` attempting to set `role='admin'` fails (`403`/`42501`); unauthenticated `/admin` login via old PIN `2026` no longer exists; admin dashboard loads real DB data.
- **Testing Requirements:** Automated negative RLS test script using anon, customer, vendor, and admin JWTs.
- **Owner:** CTO | **Complexity:** Medium

#### `P0-3`: Secure Vendor Provisioning & Authenticated Workspace Access `[Independent]`
- **Description:** Provision real vendor Supabase Auth accounts on admin approval (`admin-approve-vendor` Edge Function) and remove the insecure `referenceNumber`/phone/email workspace bypass (`VendorWorkspace.tsx:176-195`).
- **User / Business Problem:** Currently approving a vendor creates no login credentials, and anyone who knows a restaurant's phone number can open their dashboard and edit prices/bank details.
- **Expected Outcome:** Approved kitchen owners receive a secure email/WhatsApp setup link, set a password once, sign in via normal Auth, and manage only kitchens where `vendors.user_id = auth.uid()`.
- **Technical Requirements:** Create `admin-approve-vendor` Edge Function using Supabase Auth Admin API; update `VendorWorkspace.tsx` and `App.tsx` (`/vendor-workspace` loads vendor by `user_id` directly from DB rather than requiring local `approvedVendors.length > 0`).
- **Backend & DB Dependencies:** Edge Function secrets (`SUPABASE_SERVICE_ROLE_KEY`), SMTP/Resend email or manual admin setup-link copy fallback.
- **Acceptance Criteria:** Vendor cannot access another vendor's workspace by phone/ref; newly approved vendor completes password setup and activates store cleanly on a fresh phone.
- **Testing Requirements:** E2E test of Apply -> Admin Approve -> Vendor Setup Link -> Password Set -> Login -> Menu Activation.
- **Owner:** Shared (CTO builds flow; Founder tests vendor onboarding script) | **Complexity:** Large

#### `P0-4`: Server-Side Order Creation (`create-order`), Idempotency & Single-Vendor Cart Fix `[Independent]`
- **Description:** Fix `addToCart` multi-vendor corruption bug, sync `CartDrawer` async customer prefill, and move `placeOrder` to a transactional Edge Function (`create-order`).
- **User / Business Problem:** Mixing items from two kitchens silently sends everything to Kitchen #1; client-calculated prices can be altered; double-clicks can create duplicate orders.
- **Expected Outcome:** Single-vendor cart confirmation modal if switching kitchens; server calculates authoritative prices/delivery fees from DB; idempotency prevents duplicates.
- **Technical Requirements:** Guard `addToCart` (`store.tsx:1349`); add `useEffect` prefill sync + `useRef` submit lock + `directions` input in `CartDrawer.tsx`; build `create-order` Edge Function returning `{ order, guestTrackingToken }`.
- **Backend & DB Dependencies:** `orders.idempotency_key`, `orders.guest_tracking_token`, `orders` RLS locking client direct inserts.
- **Acceptance Criteria:** Adding from Kitchen B while Kitchen A is in cart prompts clear/switch; tampered client payload price is ignored by server; double-clicking Place Order creates exactly 1 order; guest can track via `orderNumber` + token after page refresh.
- **Testing Requirements:** Unit + API tests for tampered price, closed vendor, unsupported delivery area, duplicate `idempotency_key`, and guest tracking token.
- **Owner:** CTO | **Complexity:** Large

#### `P0-5`: Flutterwave Online Payment Integration & Commission/Settlement Ledger `[Requires Founder/CTO Agreement — D1, D2, D3, D4]`
- **Description:** Implement end-to-end Flutterwave payment initialization, server webhook verification, refund logging, and weekly vendor payout accounting (or explicitly lock pilot to Pay-on-Delivery until D3 is finalized).
- **User / Business Problem:** Online payment options exist in types only; `CartDrawer` forces `cash_on_delivery`; commission (`0.05` vs `0.10`) and vendor payouts are untracked.
- **Expected Outcome:** Verified online payments mark `payment_status = 'verified'` strictly after webhook + Flutterwave `/verify` API confirmation; orders store `subtotal`, `commission_amount`, `delivery_fee`, `gateway_fee`, and `vendor_payout_amount`.
- **Technical Requirements:** Checkout payment method selector (`Flutterwave` Card/Bank Transfer/USSD + `Pay on Delivery` toggleable by vendor/pilot config); `flutterwave-init` & `flutterwave-webhook` Edge Functions; webhook replay/amount-mismatch protection; `VendorSettlement` tab wiring in Vendor & Admin portals.
- **Backend & DB Dependencies:** Flutterwave merchant account (Live & Test keys, webhook secret hash `FLW_WEBHOOK_SECRET`), `payment_transactions` & `vendor_settlements` tables.
- **Acceptance Criteria:** Cancelled/failed Flutterwave payment never confirms order as paid; duplicate webhook deliveries are idempotent; partial/full mismatch triggers flagged mismatch alert; Vendor Insights accurately deducts commission.
- **Testing Requirements:** Flutterwave test-mode card/transfer E2E, spoofed `verif-hash` rejection (`401`), wrong-amount rejection, duplicate webhook test.
- **Owner:** Shared (Founder provides Flutterwave KYC/D1–D4; CTO implements) | **Complexity:** Large

#### `P0-6`: Real-Time Vendor Order Arrival & Out-of-Band Notifications `[Independent]`
- **Description:** Wire Supabase Realtime subscription for vendor/customer orders plus instant audio chime and WhatsApp/SMS backup alert when new orders arrive.
- **User / Business Problem:** Vendors running kitchens in Ijebu Ode/Ijagun will not keep a browser tab open continuously—missed orders kill customer trust on Day 1.
- **Expected Outcome:** Active Vendor Workspace updates live within `<2s` with audio chime; if vendor doesn't accept within 3 minutes (or browser is backgrounded), WhatsApp/SMS alert triggers.
- **Technical Requirements:** Realtime WebSocket listener in `orderService.ts`; explicit vendor `Enable Order Sound` opt-in button (respecting mobile autoplay policies) + browser Notification API where supported + Termii/WhatsApp notification trigger inside `notify-order`.
- **Backend & DB Dependencies:** Supabase Realtime enabled on `orders`; Termii SMS or WhatsApp Business API key (or manual founder escalation alert for closed pilot).
- **Acceptance Criteria:** Order placed on Customer phone updates Vendor dashboard live across network without reload and triggers sound/external notification.
- **Testing Requirements:** Cross-device test across mobile data + browser sleep/wake.
- **Owner:** CTO | **Complexity:** Medium

---

### P1 — Required for First Public Launch

#### `P1-1`: Supabase Storage Uploads & Replacement of Third-Party Hotlinked Images `[Independent]`
- **Description:** Replace 500 KB Base64 `localStorage` dish images and vendor application `<input type="url">` fields with compressed JPEG/WebP uploads to Supabase Storage (`menu-images`, `vendor-media`, `application-photos`), and host CHOP's own category/editorial images instead of `kikifoodies`/`googleusercontent` hotlinks.
- **User / Business Problem:** Base64 strings break cross-device loading and quota; external hotlinks can 403/vanish anytime.
- **Expected Outcome:** Vendors upload smartphone photos reliably on 3G; CHOP owns 100% of platform imagery.
- **Technical Requirements:** Client-side canvas resize/WebP compression (`<= 1000px`, `<= 250 KB`) before `POST /storage/v1/object/...`; file upload widget on `VendorRecruitmentPage` & `VendorWorkspace`.
- **Backend & DB Dependencies:** Supabase Storage buckets + MIME/size/path RLS policies.
- **Acceptance Criteria:** Dish/store photo uploaded from iPhone/Android renders cleanly across all customer devices; zero `kikifoodies`/`encrypted-tbn0` URLs in `constants.ts`.
- **Testing Requirements:** Upload test (>2MB resize, invalid MIME rejection, slow-3G upload progress & retry).
- **Owner:** Shared (Founder provides curated local images; CTO wires Storage) | **Complexity:** Medium

#### `P1-2`: Sync Customer Addresses & Favourites to DB + Fix Auth/Route Edge Bugs `[Independent]`
- **Description:** Persist `customer_addresses` & `customer_favorites` in Supabase, support OAuth PKCE `?code=` exchange, fix `check_username_available` self-collision, append `'google'` to `auth_providers` on email-linked OAuth login, fix `/account` default tab (`Saved`/`Settings`), and sync browser Back/Forward (`popstate`) with modal routes.
- **User / Business Problem:** Returning customers lose saved hostel/street addresses and favourites across devices; PKCE breaks Google sign-in under Supabase defaults; Back button leaves `/orders`/`/account` modals stuck open.
- **Expected Outcome:** Seamless returning customer experience across desktop and mobile, reliable Google OAuth, clean browser history behavior.
- **Technical Requirements:** Update `supabase.ts` (`?code` exchange + `auth_providers` merge), `20261206` RPC update, `store.tsx` History sync (`openOrders`, `openAccountModal`, `setIsCartDrawerOpen`, `initialModal` tab fix).
- **Backend & DB Dependencies:** `customer_favorites` table + `customer_addresses` existing table + Google OAuth enabled in Supabase Auth.
- **Acceptance Criteria:** Sign in with Google on mobile -> PKCE callback succeeds -> save address & favourite vendor -> open on laptop -> all data present -> press Back closes modal cleanly.
- **Testing Requirements:** Automated tests in `verify_auth_and_transformation.ts` + live staging Google OAuth test.
- **Owner:** CTO | **Complexity:** Medium

#### `P1-3`: Vendor Operational Parity, Menu Delete, Honest Analytics & Mobile Support `[Independent]`
- **Description:** Fix remaining operational friction: add `deleteMenuItem` (soft-archive if referenced by past orders), add `Decline` button to desktop order table, add `Pause Store` toggle to mobile vendor header, fix `VendorWorkspace` form re-sync `useEffect`, replace hardcoded `100%` `Fulfilled On Time` & gross payout math with real timestamp/commission math, and fix `AdminControlCenter` Overview hub delivery fees reading hardcoded `₦600`/`₦450`.
- **User / Business Problem:** Desktop vendors cannot reject pending orders from the table; mobile vendors cannot pause when overwhelmed; revenue metrics misstate take-home pay.
- **Expected Outcome:** Complete, accurate, identical vendor operational controls on both smartphone and laptop.
- **Technical Requirements:** Soft delete (`is_archived` / `deleted_at`) on `menu_items`; UI updates in `VendorWorkspace.tsx` & `AdminControlCenter.tsx`.
- **Backend & DB Dependencies:** `menu_items.is_archived BOOLEAN DEFAULT false` column.
- **Acceptance Criteria:** Desktop & mobile vendor portals pass full parity matrix; Insights net revenue matches `subtotal * (1 - commission_rate)`.
- **Testing Requirements:** Unit assertions on Insights math + mobile/desktop UI verification.
- **Owner:** CTO | **Complexity:** Medium

#### `P1-4`: Performance Code-Splitting, Official `@chop.ijebuhq` Links, Support Contact & Pre-Launch Polish `[Requires Founder Input — D5]`
- **Description:** Lazy-load `VendorWorkspace`, `AdminControlCenter`, `VendorRecruitmentPage`, and modals via `React.lazy` to cut customer bundle size well below `500 kB`; add official Instagram (`https://www.instagram.com/chop.ijebuhq/`) to `Footer.tsx` and `index.html` JSON-LD `sameAs`; wire support WhatsApp/phone link in Order Tracker/Checkout/Footer; add Waitlist button inside `MarketplaceEmptyState`; remove dead `"Coverage Map"` placeholder span.
- **User / Business Problem:** Customers currently download 100% of Vendor & Admin code (`696.78 kB`) on mobile networks and have no WhatsApp support link or official Instagram discovery path.
- **Expected Outcome:** Fast initial load (`< 250–350 kB` initial JS chunk), verifiable brand social link (`@chop.ijebuhq`), clear customer help path.
- **Technical Requirements:** `React.lazy` + `Suspense` wrappers in `App.tsx`; update `Footer.tsx`, `index.html`, `OrderTrackerModal.tsx`, `MarketplaceEmptyState.tsx`.
- **Backend & DB Dependencies:** None (Founder confirms official WhatsApp support number for D5).
- **Acceptance Criteria:** `vite build` customer entry chunk `< 500 kB` (no chunk warning); `@chop.ijebuhq` clickable with `rel="noopener noreferrer"`; support WhatsApp opens cleanly.
- **Testing Requirements:** `vite build` chunk inspection + SSR/hydration test with `Suspense`.
- **Owner:** Shared | **Complexity:** Small

#### `P1-5`: Real-Device PWA Verification, Live Staging QA & Closed 5-Kitchen Field Pilot `[Shared]`
- **Description:** Deploy full P0+P1 build to staging Vercel + Supabase (`https://...`), verify PWA installation/offline/update on real Android, iPhone, Windows, and MacBook devices, and run end-to-end closed pilot orders with 3–5 real kitchens in Ijebu Ode and Ijagun.
- **User / Business Problem:** Software tested only locally in sandbox cannot prove mobile Safari/Chrome PWA behavior, Nigerian network latency, or kitchen workflow resilience.
- **Expected Outcome:** Verified production telemetry, tested refund/cancel edge cases, and trained founding kitchen operators prior to public marketing push.
- **Technical Requirements:** Configure Vercel staging env vars, Supabase Auth redirect URLs, Google OAuth authorized origins, and Flutterwave test webhook.
- **Backend & DB Dependencies:** Cloud Supabase + Vercel + real test devices.
- **Acceptance Criteria:** Real guest & Google customer orders complete across separate devices; PWA installs and shows `/offline.html` cleanly when airplane mode toggled; zero critical console/network errors.
- **Testing Requirements:** Full Playwright + physical device checklist signed off by Founder & CTO.
- **Owner:** Shared | **Complexity:** Medium

---

### P2 — Important Early Post-Launch Improvements

| Task ID | Description | Problem Solved | Key Tech / DB Needs | Owner & Size |
|---|---|---|---|---|
| **`P2-1`** | **Admin Commission Config, Category Manager & Payout Execution UI** | Lets founder adjust commission (`5%`->`8%`), toggle/reorder `food_categories`, and mark weekly Monday vendor settlements as settled without touching SQL | Wire `food_categories` DB reads + `AdminControlCenter` Commission/Settlement tabs | CTO (Medium) |
| **`P2-2`** | **SEO Clean Routes (`/store/:slug`, `/categories/:slug`) & Edge Prerendering** | Makes every real approved kitchen and category Google-indexable with custom meta tags, `Restaurant`/`MenuItem` schema.org JSON-LD, and dynamic `/sitemap.xml` | Vercel Edge / SSR metadata middleware once real kitchens are live | CTO (Large) |
| **`P2-3`** | **Verified Customer Reviews & Personalized Home Feed** | Replaces fixed `0` rating with real post-completed-order verified reviews and surfaces dishes matching saved `foodPreferences` | `reviews` table (1 per completed `order_id`), verified buyer RLS trigger | CTO (Medium) |
| **`P2-4`** | **Typeahead Food Search & Cross-Hub Category Consistency** | Fixes `getPopulatedCategories` cross-hub filtering bug (`taxonomy.ts:297`), syncs `?q=` search to URL, and adds live dish/kitchen dropdown suggestions | Update `taxonomy.ts` + `Hero.tsx` autocomplete UI | CTO (Small) |

---

### P3 — Long-Term Opportunities (Post Product-Market Fit)

| Task ID | Description | Prerequisite / Gate | Complexity |
|---|---|---|---|
| **`P3-1`** | **Optional CHOP-Managed Dispatch Network (Rider App & Dispatch Queue)** | Only after unit economics, density, and delivery fee appetite in Ijebu Ode & Ijagun are proven; keeps vendor-delivery & pickup intact alongside optional CHOP riders | Large |
| **`P3-2`** | **Automated Weekly Bank Payouts via Flutterwave Transfers API** | Proven reconciliation accuracy from manual Monday settlement batches first | Large |
| **`P3-3`** | **Paystack Failover Gateway + Scheduled Campus/Hostel Batch Drops (Ijagun)** | Meaningful daily order volume where gateway uptime or TASUED schedule batching adds clear revenue | Medium |

---

## 5. Flutterwave Payment Implementation Blueprint (When D3 Selects Online Payments)

1. **Client (`CartDrawer.tsx`):** User submits checkout -> sends `items` (`menuItemId`, `quantity`, `selectedOptions`), `fulfillmentType`, `locationArea`, `deliveryDetails`, `paymentMethod` (`'flutterwave'` or `'cash_on_delivery'`), and UUID `idempotencyKey` to `POST /functions/v1/create-order`.
2. **Server (`create-order` Edge Function):**
   - Queries DB for vendor status + authoritative `menu_items.price` + `menu_item_options.choices.price_delta` + `service_areas` / `vendors.vendor_delivery_fee`.
   - Computes `subtotal`, `delivery_fee`, `service_fee`, `total`, `commission_amount = Math.round(subtotal * vendor.commission_rate)`, `vendor_payout_amount = (subtotal - commission_amount) + delivery_fee`.
   - Inserts `orders` (`status: 'pending_acceptance'`, `payment_status: paymentMethod === 'cash_on_delivery' ? 'unpaid' : 'pending'`).
   - If `'flutterwave'`, generates unique `tx_ref = "CHP-PAY-${orderNumber}-${shortRandom}"`, stores in `orders.payment_reference` (`UNIQUE`), and calls Flutterwave `POST /v3/payments` returning the hosted `link` (or `tx_ref` for Inline SDK).
3. **Webhook (`flutterwave-webhook` Edge Function):**
   - Rejects any request whose `verif-hash` header !== `FLW_WEBHOOK_SECRET` (`401`).
   - Calls Flutterwave `GET /v3/transactions/{id}/verify` server-side.
   - Verifies `data.status === 'successful'`, `data.currency === 'NGN'`, `data.tx_ref === order.payment_reference`, and `Number(data.amount) >= order.total`.
   - Atomically records `payment_transactions`, sets `orders.payment_status = 'verified'`, and calls `notify-order` to alert the vendor **only after payment verifies** (so vendors never cook unpaid online orders).
4. **Failure & Dispute Handling:** If customer abandons or fails Flutterwave checkout, order stays `payment_status = 'pending'` / expires automatically after 30 minutes (`Retry Payment` button in `OrderTrackerModal`); cancelled verified orders queue an automatic or admin-reviewed `refund_records` item deducting from the vendor's un-settled balance.

---

## 6. Testing & Verification Requirements Before Launch

| Test Suite | Scope | Release Gate Requirement |
|---|---|---|
| **1. RLS Security Penetration Script** | Attempt unauthorized profile role upgrade, forged `₦0` order insert, cross-vendor menu edit, unactivated vendor read, and raw waitlist read | **100% blocked (`401/403/42501`)** |
| **2. Order & Payment Edge Function Tests** | Tampered prices, duplicate `idempotency_key`, closed/paused vendor, unsupported hub delivery, spoofed Flutterwave webhook hash, wrong Naira amount, duplicate webhook replay | **100% pass against staging** |
| **3. Multi-Device E2E Journeys (Playwright)** | Customer Guest Order, Google OAuth Login -> Profile -> Reorder, Multi-vendor cart warning, Vendor Application -> Approval -> Setup -> Live Order Accept/Ready/Complete, Admin Lockout/Review | **Zero console errors across 390px mobile & 1440px desktop** |
| **4. Network & Nigerian Device Stress QA** | Slow-3G throttling (`Hero` search, dish upload, checkout double-tap guard, offline fallback `/offline.html`) | **No silent drops, no duplicate orders** |
| **5. Physical PWA & HTTPS Matrix** | Android Chrome, iOS Safari (`Add to Home Screen`), macOS Safari (`Add to Dock`), Desktop Chrome/Edge | **Verified standalone launch, offline fallback, safe `SKIP_WAITING` update** |

---

## 7. Recommended Execution Sequence (Phased, Risk-First)

1. **Phase 1 — Decisions & Cloud Foundation (D1–D6 + `P0-2` + `P1-4`):** Founder & CTO lock commission/payment rules; unify Git repo & Vercel/Supabase staging; apply RLS & schema hardening migration; replace client admin PIN; link `@chop.ijebuhq` & lazy-load bundles.
2. **Phase 2 — Real Marketplace Data & Auth Parity (`P0-1` + `P0-3` + `P1-2`):** Move `StoreProvider` CRUD from `localStorage` to Supabase services; deploy `admin-approve-vendor` auth provisioning; secure `VendorWorkspace`; sync customer addresses/favourites; fix OAuth PKCE & username RPC bugs.
3. **Phase 3 — Ordering, Notifications & Media (`P0-4` + `P0-6` + `P1-1` + `P1-3`):** Fix single-vendor cart guard; ship `create-order` Edge Function; wire Realtime + audio + WhatsApp/SMS vendor order alerts; switch dish/store photos to Supabase Storage; replace third-party hotlinked images; ship Vendor UI parity & honest Insights math.
4. **Phase 4 — Payments (`P0-5`, per D3 decision):** Ship Flutterwave initialization, webhook verification, and `VendorSettlement` weekly ledger (or launch closed pilot on COD/Bank Transfer while completing live KYC).
5. **Phase 5 — Device QA & Founding Cohort Pilot (`P1-5` -> `P2`):** Verify PWA + end-to-end orders across real phones on Vercel HTTPS, run 3–5 kitchen pilot in Ijebu Ode & Ijagun, then prioritize `P2` SEO prerendering, reviews, and category/commission admin UI from real pilot feedback.
