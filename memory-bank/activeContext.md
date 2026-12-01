# Active context

**Current focus** (one short paragraph):

Apartment Sales System is complete: new public section (`فروشات` — building list, building details, apartment details with inquiry form) and new admin module (`🏢 فروشات` — buildings, apartments, inquiries with stats and image management), backed by four new tables (`apartment_buildings`, `apartments`, `apartment_images`, `apartment_inquiries`) with zero changes to existing features.

**In progress**:

- [x] DB: appended 4 apartment tables to `backend/schema.sql` and created them live on `fkg` (only new tables; no existing table touched).
- [x] Backend: registered `apartment_buildings`/`apartments`/`apartment_images`/`apartment_inquiries` in the generic admin `modules` Set; added public endpoints `GET /api/apartment-buildings`, `GET /api/apartment-buildings/:id` (with apartments+images), `GET /api/apartments/:id` (with building+images), `POST /api/apartments/:id/inquiries` (validated, 404 on missing apartment).
- [x] Public pages: `pages/public/ApartmentSales.tsx` (building cards: image, name, address, description, total/available counts, «مشاهده جزئیات»), `BuildingDetail.tsx` (header + apartment cards with unit/floor/area/rooms/price/status badges), `ApartmentDetail.tsx` (gallery, info grid, inquiry form نام/شماره تماس/پیام → «ارسال درخواست» with success/error states), shared helpers in `apartmentShared.tsx` (types, status meta green/amber/red, fa-IR number formatting, StatusBadge, InfoField).
- [x] Admin module `frontend/src/admin/modules/ApartmentSalesModule.tsx`: 3 tabs (ساختمان‌ها/واحدها/درخواست‌ها), 6 dashboard stat cards, building CRUD with single-image upload/replace/remove, apartment CRUD with multi-image upload/sync via `apartment_images` rows, filters by building+status, inquiry list with view/mark-reviewed (is_read)/delete, Persian RTL, loading/error/success banners.
- [x] Wiring (additive only): `navigation.ts` + Navbar label → public menu `فروشات`; `App.tsx` routes `/apartments`, `/apartments/building/:id`, `/apartments/unit/:id`; `AdminDashboard` sidebar `🏢 فروشات` (id `apartment-sales`) + render branch (before GenericModule fallback).
- [x] Builds pass: backend `tsc`, frontend `tsc -b && vite build`; lint = only pre-existing baseline warnings (+3 fast-refresh hints in `apartmentShared.tsx` matching `shared.tsx` class).
- [x] Verified: API smoke (28 checks — CRUD, upload, inquiry validation/save/list/mark/delete, public endpoints, 404s, unknown-module 404, existing endpoints intact) PASS; CDP end-to-end DOM suite (31 checks — public pages, inquiry form submit → appears in admin, mobile 375px no overflow, admin module tabs/stats/RTL, regression on home/contact/news + admin HomeModule/messages, 0 JS exceptions) PASS; all TEST-* data cleaned, user's real building `خراسانی تاور۰۱` + unit `۲۲` untouched.

**Decisions (recent)**:

- Apartment Sales uses the generic admin module API (4 registered table names) + a custom React module — no changes to auth, language system, dashboard layout, or any existing module.
- `apartment_images` is a real table (per spec) synced by the admin editor on save (diff add/delete rows); inquiries keep `apartment_id` with `ON DELETE SET NULL` so deleting a unit preserves customer requests; buildings/apartments/images cascade on delete.
- `apartments.status` CHECK-constrained to `available|reserved|sold`; UI maps to Persian موجود/رزرو شده/فروخته شده with green/amber/red badges. `unit_number` is TEXT (Persian digits work — real data `۲۲`).
- Public pages are Persian/RTL-first (per spec) and read only public APIs; numbers rendered with `toLocaleString('fa-IR')`; NUMERIC columns arrive as strings and are formatted via shared `formatFaNumber`/`numberLabel`.
- Dashboard statistics for the module are computed client-side from loaded records (6 stat cards inside the module — existing `/api/admin/stats` untouched).

**Open questions**:

- None blocking.
