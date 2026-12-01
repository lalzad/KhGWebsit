import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  CheckCircle2,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";

import {
  getModule,
  removeModule,
  saveModule,
  updateModule,
  uploadFiles,
} from "../api";
import { useLanguage, type Language } from "../../hooks/useLanguage";
import { LANGUAGE_DIRECTION, LANGUAGE_LABELS } from "../../utils/language";

type Locale = Language;
type NewsStatus = "Draft" | "Published";

interface NewsRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  title_en: string;
  excerpt_en: string;
  content_en: string;
  image_url: string;
  category: string;
  status: NewsStatus;
  published_at: string | null;
  created_at?: string;
  updated_at?: string;
}

type NewsForm = NewsRecord;

const emptyNews: NewsForm = {
  id: "",
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  title_en: "",
  excerpt_en: "",
  content_en: "",
  image_url: "",
  category: "عمومی",
  status: "Draft",
  published_at: null,
};

const defaultCategories = [
  "اخبار شرکت",
  "پروژه‌های ساختمانی",
  "پروژه‌های سرک\u200cسازی",
  "معادن و منابع طبیعی",
  "اقتصاد و تجارت",
  "ورزش",
  "فعالیت‌های خیریه",
  "توسعه و پیشرفت",
  "سایر اخبار",
  "عمومی",
];

function errorMessage(value: unknown, fallback: string) {
  return value instanceof Error ? value.message : fallback;
}

function toIso(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function toDateTimeLocal(value: string | null | undefined) {
  const iso = toIso(value);
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function makeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function statusLabel(status: NewsStatus) {
  return status === "Published" ? "نشر شده" : "پیش\u200cنویس";
}

function NewsEditor({
  content,
  locale,
  onChange,
}: {
  content: string;
  locale: Locale;
  onChange: (value: string) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      Image,
    ],
    content: content || "",
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
    editorProps: {
      attributes: {
        class: "min-h-[260px] p-4 outline-none leading-8",
        dir: locale === "fa" ? "rtl" : "ltr",
      },
    },
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== (content || "")) {
      editor.commands.setContent(content || "");
    }
  }, [editor, content, locale]);

  if (!editor) {
    return <div className="p-4 text-sm text-slate-500">در حال آماده\u200cسازی ویرایشگر...</div>;
  }

  const buttonClass =
    "min-w-10 rounded-lg border border-slate-200 px-3 py-2 text-sm transition hover:bg-slate-100";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 p-3">
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleBold().run()}>ضخیم</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleItalic().run()}>مایل</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleUnderline().run()}>زیرخط</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>عنوان</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleBulletList().run()}>فهرست</button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => {
            const href = window.prompt("آدرس لینک را وارد کنید:");
            if (href) editor.chain().focus().setLink({ href }).run();
          }}
        >
          لینک
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => {
            const src = window.prompt("آدرس تصویر را وارد کنید:");
            if (src) editor.chain().focus().setImage({ src }).run();
          }}
        >
          تصویر
        </button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().undo().run()}>بازگشت</button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

export default function NewsModule() {
  const { language } = useLanguage();
  const [news, setNews] = useState<NewsRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [activeLocale, setActiveLocale] = useState<Locale>("fa");
  const [form, setForm] = useState<NewsForm>(emptyNews);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadNews = useCallback(async () => {
    try {
      setNews(await getModule<NewsRecord>("news"));
    } catch (loadError) {
      setError(errorMessage(loadError, "دریافت اخبار از سرور موفق نشد."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getModule<NewsRecord>("news")
      .then((records) => {
        if (active) setNews(records);
      })
      .catch((loadError) => {
        if (active) setError(errorMessage(loadError, "دریافت اخبار از سرور موفق نشد."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () =>
      Array.from(
        new Set([
          ...defaultCategories,
          ...news.map((item) => item.category).filter(Boolean),
        ]),
      ),
    [news],
  );

  const filteredNews = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return news.filter((item) => {
      const matchesSearch =
        !term ||
        [item.title, item.title_en, item.slug, item.category, item.excerpt, item.excerpt_en]
          .some((value) => value?.toLocaleLowerCase().includes(term));

      const hasFa = Boolean(item.title?.trim() || item.content?.trim());
      const hasEn = Boolean(item.title_en?.trim() || item.content_en?.trim());
      const matchesLanguage =
        languageFilter === "all" ||
        (languageFilter === "fa" ? hasFa : hasEn);

      return (
        matchesSearch &&
        matchesLanguage &&
        (statusFilter === "all" || item.status === statusFilter) &&
        (categoryFilter === "all" || item.category === categoryFilter)
      );
    });
  }, [news, search, statusFilter, categoryFilter, languageFilter]);

  const publishedCount = news.filter((item) => item.status === "Published").length;
  const draftCount = news.filter((item) => item.status === "Draft").length;
  const translatedCount = news.filter((item) =>
    Boolean(item.title_en?.trim() || item.content_en?.trim()),
  ).length;

  function updateField<K extends keyof NewsForm>(key: K, value: NewsForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function startCreate() {
    setForm({
      ...emptyNews,
      published_at: toDateTimeLocal(new Date().toISOString()),
    });
    setActiveLocale("fa");
    setError("");
    setShowEditor(true);
  }

  function startEdit(item: NewsRecord) {
    setForm({
      ...item,
      published_at: toDateTimeLocal(item.published_at),
    });
    setActiveLocale("fa");
    setError("");
    setShowEditor(true);
  }

  async function persist(status: NewsStatus) {
    if (!form.title.trim() && !form.title_en.trim()) {
      setError("عنوان خبر حداقل به یک زبان الزامی است.");
      return;
    }

    if (!form.content.trim() && !form.content_en.trim()) {
      setError("متن خبر حداقل به یک زبان الزامی است.");
      return;
    }

    const savedAt = toIso(form.published_at);
    const payload = {
      title: form.title.trim() || form.title_en.trim(),
      slug:
        form.slug.trim() ||
        makeSlug(form.title_en || form.title) ||
        `news-${Date.now()}`,
      excerpt: form.excerpt.trim(),
      content: form.content,
      title_en: form.title_en.trim(),
      excerpt_en: form.excerpt_en.trim(),
      content_en: form.content_en,
      image_url: form.image_url.trim(),
      category: form.category.trim() || "عمومی",
      status,
      published_at:
        status === "Published"
          ? savedAt || new Date().toISOString()
          : savedAt,
    };

    setSaving(true);
    setError("");
    try {
      if (form.id) {
        await updateModule<NewsRecord>("news", form.id, payload);
      } else {
        await saveModule<NewsRecord>("news", payload);
      }
      setShowEditor(false);
      setForm(emptyNews);
      await loadNews();
    } catch (saveError) {
      setError(errorMessage(saveError, "ذخیره خبر در سرور موفق نشد."));
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(item: NewsRecord, status: NewsStatus) {
    setBusyId(item.id);
    setError("");
    try {
      await updateModule<NewsRecord>("news", item.id, {
        status,
        published_at:
          status === "Published"
            ? toIso(item.published_at) || new Date().toISOString()
            : item.published_at,
      });
      await loadNews();
    } catch (statusError) {
      setError(errorMessage(statusError, "تغییر وضعیت خبر موفق نشد."));
    } finally {
      setBusyId("");
    }
  }

  async function deleteNews(item: NewsRecord) {
    if (!window.confirm(`خبر «${item.title || item.title_en}» حذف شود؟`)) return;

    setBusyId(item.id);
    setError("");
    try {
      await removeModule("news", item.id);
      await loadNews();
    } catch (deleteError) {
      setError(errorMessage(deleteError, "حذف خبر موفق نشد."));
    } finally {
      setBusyId("");
    }
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setError("");
    try {
      const result = await uploadFiles([file]);
      const url = result.files[0];
      if (!url) throw new Error("آپلود تصویر موفق نشد.");
      updateField("image_url", url);
    } catch (uploadError) {
      setError(errorMessage(uploadError, "آپلود تصویر موفق نشد."));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-100 p-4 text-slate-800 md:p-8" dir={LANGUAGE_DIRECTION[language]}>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-gold">KHORASANI CMS</span>
          <h1 className="mt-2 flex items-center gap-2 font-display text-3xl text-navy">
            <Newspaper className="h-7 w-7 text-gold" />
            مدیریت اخبار
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            ایجاد، ویرایش، انتشار و آرشیو اخبار به زبان فارسی و انگلیسی
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              void loadNews();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold transition hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            تازه\u200cسازی
          </button>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2 text-sm font-bold text-white transition hover:bg-[#ad8229]"
          >
            <Plus size={18} />
            خبر جدید
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="بستن پیام">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="مجموع اخبار" value={news.length} icon={<Newspaper />} />
        <StatCard title="منتشر شده" value={publishedCount} icon={<CheckCircle2 />} />
        <StatCard title="پیش\u200cنویس" value={draftCount} icon={<FileText />} />
        <StatCard title="دارای ترجمه انگلیسی" value={translatedCount} icon={<UploadCloud />} />
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_180px_180px_170px]">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
          <Search size={18} className="text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جستجوی عنوان، دسته یا لینک..."
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
          aria-label="فیلتر وضعیت"
        >
          <option value="all">همه وضعیت‌ها</option>
          <option value="Published">نشر شده</option>
          <option value="Draft">پیش\u200cنویس</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
          aria-label="فیلتر دسته\u200cبندی"
        >
          <option value="all">همه دسته\u200cبندی‌ها</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select
          value={languageFilter}
          onChange={(event) => setLanguageFilter(event.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
          aria-label="فیلتر زبان"
        >
          <option value="all">همه زبان‌ها</option>
          <option value="fa">{LANGUAGE_LABELS.fa}</option>
          <option value="en">English</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-slate-500">
              <tr>
                <th className="p-4 text-right">خبر</th>
                <th className="p-4 text-right">دسته\u200cبندی</th>
                <th className="p-4 text-right">زبان</th>
                <th className="p-4 text-right">وضعیت</th>
                <th className="p-4 text-right">تاریخ نشر</th>
                <th className="p-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-500">
                    در حال دریافت اخبار...
                  </td>
                </tr>
              ) : filteredNews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-500">
                    خبری برای نمایش وجود ندارد.
                  </td>
                </tr>
              ) : (
                filteredNews.map((item) => (
                  <tr key={item.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title || item.title_en}
                            className="h-12 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="grid h-12 w-14 place-items-center rounded-lg bg-slate-100 text-slate-400">
                            <ImageIcon size={18} />
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-navy">
                            {item.title || item.title_en}
                          </div>
                          <div dir="ltr" className="mt-1 text-xs text-slate-400">
                            /{item.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">{item.category || "-"}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {item.title || item.content ? (
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{LANGUAGE_LABELS.fa}</span>
                        ) : null}
                        {item.title_en || item.content_en ? (
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">EN</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          item.status === "Published"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {statusLabel(item.status)}
                      </span>
                    </td>
                    <td className="p-4">
                      {item.published_at
                        ? new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-GB", { dateStyle: "medium" }).format(
                            new Date(item.published_at),
                          )
                        : "-"}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          title="ویرایش"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            void changeStatus(
                              item,
                              item.status === "Published" ? "Draft" : "Published",
                            )
                          }
                          title={item.status === "Published" ? "لغو نشر" : "نشر خبر"}
                          className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50 disabled:opacity-40"
                        >
                          {item.status === "Published" ? <EyeOff size={17} /> : <CheckCircle2 size={17} />}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void deleteNews(item)}
                          title="حذف"
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showEditor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-navy/60 p-4" role="dialog" aria-modal="true">
          <div className="mx-auto my-4 w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <h2 className="font-display text-2xl text-navy">
                  {form.id ? "ویرایش خبر" : "ایجاد خبر جدید"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  وضعیت فعلی: {statusLabel(form.status)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-lg p-2 transition hover:bg-slate-100"
                aria-label="بستن ویرایشگر"
              >
                <X />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex gap-2 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveLocale("fa")}
                  className={`rounded-t-lg px-5 py-3 text-sm font-bold transition ${
                    activeLocale === "fa"
                      ? "border-b-2 border-gold text-navy"
                      : "text-slate-500 hover:text-navy"
                  }`}
                >
                  فارسی / Persian
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLocale("en")}
                  className={`rounded-t-lg px-5 py-3 text-sm font-bold transition ${
                    activeLocale === "en"
                      ? "border-b-2 border-gold text-navy"
                      : "text-slate-500 hover:text-navy"
                  }`}
                >
                  English
                </button>
              </div>

              {activeLocale === "fa" ? (
                <div className="space-y-5" dir="rtl">
                  <label className="block text-sm font-bold text-navy">
                    عنوان خبر (فارسی)
                    <input
                      value={form.title}
                      onChange={(event) => updateField("title", event.target.value)}
                      className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                      placeholder="عنوان خبر را وارد کنید..."
                    />
                  </label>
                  <label className="block text-sm font-bold text-navy">
                    خلاصه خبر (فارسی)
                    <textarea
                      value={form.excerpt}
                      onChange={(event) => updateField("excerpt", event.target.value)}
                      rows={3}
                      className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                      placeholder="خلاصه کوتاه خبر..."
                    />
                  </label>
                  <div>
                    <span className="text-sm font-bold text-navy">متن کامل خبر (فارسی)</span>
                    <div className="mt-2">
                      <NewsEditor
                        content={form.content}
                        locale="fa"
                        onChange={(value) => updateField("content", value)}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5" dir="ltr">
                  <label className="block text-sm font-bold text-navy">
                    News title (English)
                    <input
                      value={form.title_en}
                      onChange={(event) => updateField("title_en", event.target.value)}
                      className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                      placeholder="Enter news title..."
                    />
                  </label>
                  <label className="block text-sm font-bold text-navy">
                    Short summary (English)
                    <textarea
                      value={form.excerpt_en}
                      onChange={(event) => updateField("excerpt_en", event.target.value)}
                      rows={3}
                      className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                      placeholder="Enter a short summary..."
                    />
                  </label>
                  <div>
                    <span className="text-sm font-bold text-navy">Full article (English)</span>
                    <div className="mt-2">
                      <NewsEditor
                        content={form.content_en}
                        locale="en"
                        onChange={(value) => updateField("content_en", value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <span className="text-sm font-bold text-navy">تصویر شاخص</span>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold transition hover:border-gold">
                    <UploadCloud size={18} className="text-gold" />
                    {uploading ? "در حال آپلود..." : "آپلود تصویر"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void uploadImage(file);
                      }}
                    />
                  </label>
                  <input
                    value={form.image_url}
                    onChange={(event) => updateField("image_url", event.target.value)}
                    dir="ltr"
                    className="min-w-[240px] flex-1 rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-gold"
                    placeholder="/uploads/..."
                  />
                  {form.image_url && (
                    <img
                      src={form.image_url}
                      alt="تصویر شاخص"
                      className="h-16 w-20 rounded-lg object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm font-bold text-navy">
                  دسته\u200cبندی
                  <select
                    value={form.category}
                    onChange={(event) => updateField("category", event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-bold text-navy">
                  لینک اختصاصی (Slug)
                  <input
                    value={form.slug}
                    onChange={(event) => updateField("slug", event.target.value)}
                    dir="ltr"
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                    placeholder="news-title"
                  />
                </label>
                <label className="block text-sm font-bold text-navy md:col-span-2">
                  تاریخ نشر
                  <input
                    type="datetime-local"
                    value={form.published_at || ""}
                    onChange={(event) => updateField("published_at", event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                  />
                </label>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>

            <div className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-xl border border-slate-200 px-5 py-2 text-sm font-bold transition hover:bg-slate-50"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => void persist("Draft")}
                className="inline-flex items-center gap-2 rounded-xl border border-gold px-5 py-2 text-sm font-bold text-navy transition hover:bg-amber-50 disabled:opacity-50"
              >
                <Save size={18} />
                ذخیره پیش\u200cنویس
              </button>
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => void persist("Published")}
                className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2 text-sm font-bold text-white transition hover:bg-[#ad8229] disabled:opacity-50"
              >
                <CheckCircle2 size={18} />
                {saving ? "در حال ذخیره..." : "نشر خبر"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-xs text-slate-500">{title}</p>
        <p className="mt-2 font-display text-2xl text-navy">{value}</p>
      </div>
      <div className="rounded-xl bg-amber-50 p-3 text-gold">{icon}</div>
    </div>
  );
}
