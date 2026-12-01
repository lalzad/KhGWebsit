# Project Progress - KhG Website

## Completed
- Frontend build passed successfully
- Frontend lint completed without errors
- Backend TypeScript build verified
- Live API smoke test completed for: login/list/create/PATCH/publish/detail/upload/unpublish/delete
- Public /pages/:slug route added with language-aware meta, sanitized content, publication date, and safe YouTube/Vimeo embeds
- PagesManagement CRUD operations verified (create-bilingual, publish, public-detail, upload, image-patch, unpublish, delete)
- Admin news module fully functional: list, create, edit, delete, draft/publish/unpublish, search, filters, image upload
- Bilingual Dari/English editing mapped to existing `news` fields plus three new English columns

- Contact Information management uses existing `settings` module under key `contact`
- Existing settings contact values preserved and extended with hero, map, images and bilingual fields
- Public `/api/settings/public` returns contact data; shared `useContactInformation` hook consumes it
- Contact page, Footer, Header-adjacent layouts and legacy Contact export now read settings data
- Hardcoded phone, email, address and Google Maps values removed from frontend code
- Removed unauthorized `contact_page` / `company_contact` module registrations
- Frontend build and backend TypeScript build pass
- Contact page renders only settings values (no contact-value fallbacks or default contact images)
- Header top bar and Footer both read the settings contact record on every public page
- Dynamic rendering verified with headless Chrome after changing address through the admin settings API; `/`, `/about`, `/services`, `/projects`, `/news`, `/contact` all updated, then original value restored

- Home Page Management module completed: admin sidebar `صفحه اصلی` → `HomeModule.tsx` with 8 editable sections (hero, stats, intro, services, featured projects, partners, global images, CTA)
- Public `GET /api/partners` endpoint added (was missing; also fixes Partners page 404)
- `Home.tsx` fully rewritten: settings-driven sections + services/projects/partners from public APIs; zero hardcoded content
- Featured projects stored as `featured_project_ids` in settings `homepage`; services/projects/partners CRUD via existing module APIs
- `settings.homepage` seeded with new keys (buttons, stats labels, about image, CTA button, featured ids); unknown keys preserved on save
- Cards updated for dynamic data: ServiceCard (icon + optional image), ProjectCard (optional fields, safe progress)
- Frontend build (`tsc -b && vite build`) and backend `tsc` pass; lint has warnings only
- Verified: CDP headless test of admin HomeModule (all 8 sections, RTL, 69 inputs, 0 exceptions) PASS; homepage change→verify→restore via admin API PASS; contact page unaffected

- Apartment Sales System completed: 4 new tables (`apartment_buildings`, `apartments`, `apartment_images`, `apartment_inquiries`) added to schema.sql + live DB; no existing table or route changed
- Backend: 4 apartment modules registered in generic admin `modules` Set; public endpoints `GET /api/apartment-buildings`, `GET /api/apartment-buildings/:id`, `GET /api/apartments/:id`, `POST /api/apartments/:id/inquiries`
- Public section: menu `فروشات` + routes `/apartments`, `/apartments/building/:id`, `/apartments/unit/:id` (ApartmentSales, BuildingDetail, ApartmentDetail) — RTL Persian, status badges green/amber/red, inquiry form saves to DB
- Admin module `🏢 فروشات` (ApartmentSalesModule.tsx): tabs ساختمان‌ها/واحدها/درخواست‌ها, 6 stat cards, building CRUD + image upload, apartment CRUD + multi-image sync, filters, inquiry view/mark-reviewed/delete
- Builds pass (backend `tsc`, frontend `tsc -b && vite build`); lint only baseline warnings
- Verified: 28-check API smoke PASS; 31-check CDP end-to-end suite PASS (public pages → inquiry submit → admin list, mobile no-overflow, admin regression, 0 exceptions); all TEST-* data cleaned, real user data intact

## Active
- None

## Blocked
- No active blockers; no known issues
