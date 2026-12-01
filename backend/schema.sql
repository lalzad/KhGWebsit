CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TABLE IF NOT EXISTS admins (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'Editor' CHECK (role IN ('Super Admin','Admin','Editor')), is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS projects (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, description TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT 'ساختمان', status TEXT NOT NULL DEFAULT 'در حال اجرا', progress INTEGER NOT NULL DEFAULT 0 CHECK(progress BETWEEN 0 AND 100), completion_date DATE, image_url TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS news (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, excerpt TEXT NOT NULL DEFAULT '', content TEXT NOT NULL DEFAULT '', image_url TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'پیش‌نویس', published_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS gallery (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL DEFAULT '', album TEXT NOT NULL DEFAULT 'پروژه‌ها', image_url TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
ALTER TABLE gallery ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'image';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS province TEXT NOT NULL DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS district TEXT NOT NULL DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS budget NUMERIC(14,2) NOT NULL DEFAULT 0;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE news ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT '';
ALTER TABLE news ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'عمومی';
ALTER TABLE news ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE news ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE news ADD COLUMN IF NOT EXISTS title_en TEXT NOT NULL DEFAULT '';
ALTER TABLE news ADD COLUMN IF NOT EXISTS excerpt_en TEXT NOT NULL DEFAULT '';
ALTER TABLE news ADD COLUMN IF NOT EXISTS content_en TEXT NOT NULL DEFAULT '';
ALTER TABLE news DROP CONSTRAINT IF EXISTS news_status_check;
ALTER TABLE news ADD CONSTRAINT news_status_check CHECK (status IN ('Draft', 'Published', 'پیش‌نویس', 'منتشر شده'));
CREATE TABLE IF NOT EXISTS jobs (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL, department TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT 'کابل', description TEXT NOT NULL DEFAULT '', is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS contacts (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', subject TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, is_read BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value JSONB NOT NULL DEFAULT '{}'::jsonb, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS pages (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), slug TEXT NOT NULL, language TEXT NOT NULL DEFAULT 'fa' CHECK (language IN ('fa', 'en')), title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', image_url TEXT NOT NULL DEFAULT '', is_published BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(slug, language));
ALTER TABLE pages ADD COLUMN IF NOT EXISTS content TEXT NOT NULL DEFAULT '';
ALTER TABLE pages ADD COLUMN IF NOT EXISTS seo_title TEXT NOT NULL DEFAULT '';
ALTER TABLE pages ADD COLUMN IF NOT EXISTS seo_description TEXT NOT NULL DEFAULT '';
ALTER TABLE pages ADD COLUMN IF NOT EXISTS video_url TEXT NOT NULL DEFAULT '';
ALTER TABLE pages ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
INSERT INTO pages (slug, language, title, description, image_url, is_published) VALUES ('about', 'fa', 'هدف در هر پروژه.', 'خراسانی گروپ از سال ۲۰۰۸ از یک شرکت ساختمانی به شریک قابل اعتماد و چندبخشی برای پروژه‌های مهم افغانستان تبدیل شده است.', 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80', TRUE), ('about', 'en', 'Purpose in every project.', 'Since 2008, Khorasani Group has grown from a construction company into a trusted, multi-sector partner for Afghanistan’s most important projects.', 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80', TRUE) ON CONFLICT (slug, language) DO NOTHING;
CREATE TABLE IF NOT EXISTS services (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', image_url TEXT NOT NULL DEFAULT '', is_published BOOLEAN NOT NULL DEFAULT TRUE, sort_order INTEGER NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
ALTER TABLE services ADD COLUMN IF NOT EXISTS icon TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS donations (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', goal NUMERIC(14,2) NOT NULL DEFAULT 0, raised NUMERIC(14,2) NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'فعال', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS partners (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', logo_url TEXT NOT NULL DEFAULT '', website TEXT NOT NULL DEFAULT '', is_published BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS media (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL DEFAULT '', url TEXT NOT NULL, media_type TEXT NOT NULL DEFAULT 'image', category TEXT NOT NULL DEFAULT 'عمومی', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS applications (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', job_id UUID REFERENCES jobs(id) ON DELETE SET NULL, cv_url TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'جدید', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS contacts_read_idx ON contacts(is_read, created_at DESC);
ALTER TABLE projects ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE news ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE gallery ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE services ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE donations ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE partners ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE media ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE applications ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'fa';
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_language_check;
ALTER TABLE news DROP CONSTRAINT IF EXISTS news_language_check;
ALTER TABLE gallery DROP CONSTRAINT IF EXISTS gallery_language_check;
ALTER TABLE services DROP CONSTRAINT IF EXISTS services_language_check;
ALTER TABLE donations DROP CONSTRAINT IF EXISTS donations_language_check;
ALTER TABLE partners DROP CONSTRAINT IF EXISTS partners_language_check;
ALTER TABLE jobs DROP CONSTRAINT IF EXISTS jobs_language_check;
ALTER TABLE contacts DROP CONSTRAINT IF EXISTS contacts_language_check;
ALTER TABLE media DROP CONSTRAINT IF EXISTS media_language_check;
ALTER TABLE applications DROP CONSTRAINT IF EXISTS applications_language_check;
ALTER TABLE settings DROP CONSTRAINT IF EXISTS settings_language_check;
UPDATE projects SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE news SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE gallery SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE services SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE donations SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE partners SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE jobs SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE contacts SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE media SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE applications SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
UPDATE settings SET language = 'fa' WHERE language IS NULL OR language NOT IN ('fa','en');
ALTER TABLE projects ADD CONSTRAINT projects_language_check CHECK (language IN ('fa','en'));
ALTER TABLE news ADD CONSTRAINT news_language_check CHECK (language IN ('fa','en'));
ALTER TABLE gallery ADD CONSTRAINT gallery_language_check CHECK (language IN ('fa','en'));
ALTER TABLE services ADD CONSTRAINT services_language_check CHECK (language IN ('fa','en'));
ALTER TABLE donations ADD CONSTRAINT donations_language_check CHECK (language IN ('fa','en'));
ALTER TABLE partners ADD CONSTRAINT partners_language_check CHECK (language IN ('fa','en'));
ALTER TABLE jobs ADD CONSTRAINT jobs_language_check CHECK (language IN ('fa','en'));
ALTER TABLE contacts ADD CONSTRAINT contacts_language_check CHECK (language IN ('fa','en'));
ALTER TABLE media ADD CONSTRAINT media_language_check CHECK (language IN ('fa','en'));
ALTER TABLE applications ADD CONSTRAINT applications_language_check CHECK (language IN ('fa','en'));
ALTER TABLE settings ADD CONSTRAINT settings_language_check CHECK (language IN ('fa','en'));
ALTER TABLE projects ADD COLUMN IF NOT EXISTS start_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE services ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'عمومی';
ALTER TABLE services ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE gallery ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';
ALTER TABLE gallery ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'عمومی';
ALTER TABLE gallery ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE gallery ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE media ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';
ALTER TABLE media ADD COLUMN IF NOT EXISTS thumbnail_url TEXT NOT NULL DEFAULT '';
ALTER TABLE media ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE media ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE partners ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'عمومی';
ALTER TABLE partners ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE partners ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS requirements TEXT NOT NULL DEFAULT '';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS deadline DATE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'عمومی';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS reply TEXT NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS replied_at TIMESTAMPTZ;
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS is_spam BOOLEAN NOT NULL DEFAULT FALSE;

-- Takhar Knowledge & Development Center. Facts are source-linked and articles
-- are drafts until an editor changes editorial_status to Published.
CREATE TABLE IF NOT EXISTS takhar_districts (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name_en TEXT NOT NULL UNIQUE, name_fa TEXT NOT NULL, overview_en TEXT NOT NULL DEFAULT '', overview_fa TEXT NOT NULL DEFAULT '', source_url TEXT NOT NULL DEFAULT '', verification_status TEXT NOT NULL DEFAULT 'Verified', is_published BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS infrastructure_projects (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title_en TEXT NOT NULL, title_fa TEXT NOT NULL DEFAULT '', description_en TEXT NOT NULL DEFAULT '', description_fa TEXT NOT NULL DEFAULT '', project_type TEXT NOT NULL DEFAULT 'Infrastructure', district TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Planned', contractor TEXT NOT NULL DEFAULT '', source_url TEXT NOT NULL DEFAULT '', source_name TEXT NOT NULL DEFAULT '', source_date DATE, verification_status TEXT NOT NULL DEFAULT 'Unverified', is_published BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS mineral_resources (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name_en TEXT NOT NULL, name_fa TEXT NOT NULL DEFAULT '', description_en TEXT NOT NULL DEFAULT '', description_fa TEXT NOT NULL DEFAULT '', area_note TEXT NOT NULL DEFAULT '', resource_type TEXT NOT NULL DEFAULT 'Mineral occurrence', source_url TEXT NOT NULL DEFAULT '', source_name TEXT NOT NULL DEFAULT '', verification_status TEXT NOT NULL DEFAULT 'Verified', environmental_note_en TEXT NOT NULL DEFAULT '', environmental_note_fa TEXT NOT NULL DEFAULT '', is_published BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS group_activities (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title_en TEXT NOT NULL, title_fa TEXT NOT NULL DEFAULT '', description_en TEXT NOT NULL DEFAULT '', description_fa TEXT NOT NULL DEFAULT '', activity_type TEXT NOT NULL DEFAULT 'Development', location TEXT NOT NULL DEFAULT '', activity_date DATE, source_url TEXT NOT NULL DEFAULT '', verification_status TEXT NOT NULL DEFAULT 'Unverified', is_published BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS knowledge_articles (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), slug TEXT NOT NULL UNIQUE, title_en TEXT NOT NULL, title_fa TEXT NOT NULL, excerpt_en TEXT NOT NULL DEFAULT '', excerpt_fa TEXT NOT NULL DEFAULT '', content_en TEXT NOT NULL DEFAULT '', content_fa TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT 'Takhar', featured_image_url TEXT NOT NULL DEFAULT '', source_name TEXT NOT NULL DEFAULT '', source_url TEXT NOT NULL DEFAULT '', source_published_at DATE, seo_title_en TEXT NOT NULL DEFAULT '', seo_title_fa TEXT NOT NULL DEFAULT '', seo_description_en TEXT NOT NULL DEFAULT '', seo_description_fa TEXT NOT NULL DEFAULT '', editorial_status TEXT NOT NULL DEFAULT 'Draft' CHECK (editorial_status IN ('Draft','In Review','Published')), reviewed_at TIMESTAMPTZ, published_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS knowledge_articles_public_idx ON knowledge_articles(editorial_status, published_at DESC);

-- Contact information is stored in the existing settings module under the
-- `contact` key. No separate contact module or table is created.
INSERT INTO settings (key, value) VALUES ('contact', '{}'::jsonb) ON CONFLICT (key) DO NOTHING;

INSERT INTO takhar_districts (name_en, name_fa, source_url) VALUES
('Baharak','بهارک','https://nps.edu/web/ccs/takhar'),('Bangi','بنگی','https://nps.edu/web/ccs/takhar'),('Chah Ab','چاه‌آب','https://nps.edu/web/ccs/takhar'),('Chal','چال','https://nps.edu/web/ccs/takhar'),('Darqad','درقد','https://nps.edu/web/ccs/takhar'),('Dasht-e Qala','دشت‌قلعه','https://nps.edu/web/ccs/takhar'),('Farkhar','فرخار','https://nps.edu/web/ccs/takhar'),('Hazar Sumuch','هزارسموچ','https://nps.edu/web/ccs/takhar'),('Ishkamish','اشکمش','https://nps.edu/web/ccs/takhar'),('Kalafgan','کلفگان','https://nps.edu/web/ccs/takhar'),('Khwaja Bahawuddin','خواجه بهاوالدین','https://nps.edu/web/ccs/takhar'),('Khwaja Ghar','خواجه‌غار','https://nps.edu/web/ccs/takhar'),('Namak Ab','نمک‌آب','https://nps.edu/web/ccs/takhar'),('Rustaq','رستاق','https://nps.edu/web/ccs/takhar'),('Warsaj','ورسج','https://nps.edu/web/ccs/takhar'),('Yangi Qala','ینگی‌قلعه','https://nps.edu/web/ccs/takhar') ON CONFLICT (name_en) DO NOTHING;

INSERT INTO mineral_resources (name_en,name_fa,description_en,description_fa,area_note,resource_type,source_name,source_url,environmental_note_en,environmental_note_fa) VALUES
('Alluvial gold','طلای آبرفتی','USGS identifies the Samti, Nooraba–Khasar–Anjir and Kocha River placer areas in north Takhar as assessed historical deposits or permissive areas. This is geological information, not a production or investment claim.','سروی جیولوجی امریکا ساحات رسوبی سمتی، نورابه–خسار–انجیر و دریای کوچه را در شمال تخار بررسی کرده است. این معلومات جیولوجی است، نه ادعای تولید یا سرمایه‌گذاری.','North Takhar area of interest','Gold','USGS Open-File Report 2013–1180','https://pubs.usgs.gov/of/2013/1180/','Any activity requires lawful licensing, environmental assessment, and community safeguards.','هر فعالیت نیازمند جواز قانونی، ارزیابی محیط‌زیستی و رعایت حقوق جامعه است.'),
('Evaporite-related minerals','منرال‌های تبخیری','USGS reports recognized Takhar-area occurrences of rock salt and gypsum, with possible sulfur and celestite; other commodities are described as potential rather than confirmed deposits.','سروی جیولوجی امریکا از رخدادهای نمک سنگی و گچ در ساحه تخار و امکان گوگرد و سلستین گزارش داده است؛ سایر مواد فقط ظرفیت احتمالی اند.','Takhar area of interest','Industrial minerals','USGS Open-File Report 2011–1204, chapter 26A','https://pubs.usgs.gov/of/2011/1204/pdf/26A.pdf','Resource information must not be read as permission to extract.','معلومات منابع به معنی اجازه استخراج نیست.') ON CONFLICT DO NOTHING;

-- Apartment Sales module (new tables only; existing tables are untouched).
CREATE TABLE IF NOT EXISTS apartment_buildings (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, address TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS apartments (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), building_id UUID NOT NULL REFERENCES apartment_buildings(id) ON DELETE CASCADE, unit_number TEXT NOT NULL, floor INTEGER NOT NULL DEFAULT 0, area NUMERIC(12,2) NOT NULL DEFAULT 0, rooms INTEGER NOT NULL DEFAULT 0, price NUMERIC(16,2) NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold')), description TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS apartments_building_idx ON apartments(building_id);
CREATE TABLE IF NOT EXISTS apartment_images (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), apartment_id UUID NOT NULL REFERENCES apartments(id) ON DELETE CASCADE, image_url TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS apartment_images_apartment_idx ON apartment_images(apartment_id);
CREATE TABLE IF NOT EXISTS apartment_inquiries (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), apartment_id UUID REFERENCES apartments(id) ON DELETE SET NULL, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, is_read BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS apartment_inquiries_apartment_idx ON apartment_inquiries(apartment_id);
