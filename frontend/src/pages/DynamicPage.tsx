import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { Button, Container } from "../components/UI";
import { images } from "../data/site";
import { useLanguage } from "../hooks/useLanguage";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { sanitizeHtml } from "../utils/sanitizeHtml";
import { getEmbedUrl } from "../utils/videoEmbed";
import type { Language } from "../hooks/useLanguage";
import { LANGUAGE_LABELS } from "../utils/language";

type PageContent = {
  id: string;
  slug: string;
  language: Language;
  title: string;
  description: string;
  content: string;
  seo_title: string;
  seo_description: string;
  video_url: string;
  image_url: string;
  is_published: boolean;
  published_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export default function DynamicPage({ slug: slugProp }: { slug?: string }) {
  const params = useParams();
  const { language } = useLanguage();
  const slug = slugProp || params.slug || "";
  const [item, setItem] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(Boolean(slug));
  const [notFound, setNotFound] = useState(!slug);

  useDocumentMeta(
    item?.seo_title || item?.title || slug || (language === "fa" ? "صفحه" : "Page"),
    item?.seo_description || item?.description || "",
  );

  useEffect(() => {
    if (!slug) return;

    let active = true;
    fetch(`/api/pages/${encodeURIComponent(slug)}?language=${language}`)
      .then(async (response) => {
        if (response.status === 404) return null;
        return response.ok
          ? (response.json() as Promise<PageContent>)
          : Promise.reject(new Error("Page unavailable"));
      })
      .then((record) => {
        if (!active) return;
        if (record) {
          setItem(record);
          setNotFound(false);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, language]);

  if (loading) {
    return (
      <main className="grid min-h-[60vh] place-items-center">
        <Container className="text-sm text-slate-500">
          {language === "fa" ? "در حال دریافت صفحه..." : "Loading page..."}
        </Container>
      </main>
    );
  }

  if (notFound || !item) {
    return (
      <main className="grid min-h-[60vh] place-items-center px-6 text-center">
        <Container>
          <span className="text-[11px] font-bold uppercase tracking-[.2em] text-gold">404</span>
          <h1 className="mt-4 font-display text-4xl text-navy">
            {language === "fa" ? "صفحه پیدا نشد." : "Page not found."}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-slate-500">
            {language === "fa"
              ? "این صفحه وجود ندارد یا منتشر نشده است."
              : "This page does not exist or has not been published."}
          </p>
          <div className="mt-8 flex justify-center">
            <Button href="/">{language === "fa" ? "بازگشت به خانه" : "Return home"}</Button>
          </div>
        </Container>
      </main>
    );
  }

  const date = item.published_at
    ? new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-GB", {
        dateStyle: "long",
      }).format(new Date(item.published_at))
    : "";
  const embedUrl = getEmbedUrl(item.video_url);
  const heroImage = item.image_url || images.building;

  return (
    <main>
      <section
        className="flex min-h-[360px] items-end bg-cover bg-center py-16 text-white"
        style={{
          backgroundImage: `linear-gradient(90deg,rgba(8,26,48,.95),rgba(8,26,48,.55)),url(${heroImage})`,
        }}
      >
        <Container>
          <span className="text-[11px] font-bold uppercase tracking-[.18em] text-[#e5c477]">
            {language === "fa" ? "صفحه خراسانی گروپ" : "Khorasani Group page"}
          </span>
          <h1 className="mt-5 max-w-4xl font-display text-5xl leading-none md:text-6xl">
            {item.title}
          </h1>
          {date && <p className="mt-5 text-sm text-slate-200">{date}</p>}
        </Container>
      </section>

      <section className="py-20">
        <Container className="grid gap-12 md:grid-cols-[220px_1fr]">
          <aside className="h-fit border-t-2 border-gold bg-mist p-6">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold">
              {LANGUAGE_LABELS[item.language === "fa" ? "fa" : "en"]}
            </span>
            <p className="mt-4 text-sm font-bold text-navy">{date || item.slug}</p>
            <p dir="ltr" className="mt-2 break-all text-xs text-slate-400">
              /pages/{item.slug}
            </p>
          </aside>

          <article dir={item.language === "fa" ? "rtl" : "ltr"}>
            {item.content ? (
              <div
                className="news-content"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.content) }}
              />
            ) : (
              <p className="text-lg leading-8 text-slate-600">{item.description}</p>
            )}

            {embedUrl && (
              <div className="mt-10 aspect-video overflow-hidden rounded-xl bg-navy">
                <iframe
                  className="h-full w-full"
                  src={embedUrl}
                  title={item.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </article>
        </Container>
      </section>
    </main>
  );
}
