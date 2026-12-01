import { useCallback, useEffect, useState } from 'react'
import { Button, Container, ProjectCard, SectionHeading, ServiceCard, StatsCounter } from '../components/UI'
import { SEO } from './Pages'
import { useLanguage } from '../hooks/useLanguage'
import { ErrorState, LoadingState, usePublishedData, type Partner, type PublicProject, type PublicService } from './public/shared'

type HomepageContent = Record<string, string>

function pick(content: HomepageContent, base: string, language: 'fa' | 'en') {
  return content[`${base}_${language}`] || ''
}

export default function Home() {
  const { language } = useLanguage()
  const fa = language === 'fa'
  const dir = fa ? 'rtl' : 'ltr'

  const [content, setContent] = useState<HomepageContent>({})
  const [featuredIds, setFeaturedIds] = useState<string[]>([])
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [settingsError, setSettingsError] = useState(false)

  const loadSettings = useCallback(async () => {
    setSettingsLoading(true)
    setSettingsError(false)
    try {
      const response = await fetch('/api/settings/public')
      if (!response.ok) throw new Error(`Request failed: ${response.status}`)
      const records = (await response.json()) as Array<{ key: string; value: Record<string, unknown> }>
      const homepage = records.find(record => record.key === 'homepage')?.value || {}
      const next: HomepageContent = {}
      Object.entries(homepage).forEach(([key, value]) => {
        if (typeof value === 'string') next[key] = value
      })
      setContent(next)
      const ids = homepage.featured_project_ids
      setFeaturedIds(Array.isArray(ids) ? ids.map(String) : [])
    } catch {
      setSettingsError(true)
    } finally {
      setSettingsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSettings()
    const refresh = () => void loadSettings()
    window.addEventListener('focus', refresh)
    window.addEventListener('homepage-settings-updated', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('homepage-settings-updated', refresh)
    }
  }, [loadSettings])

  const servicesData = usePublishedData<PublicService[]>('/api/services')
  const projectsData = usePublishedData<PublicProject[]>('/api/projects')
  const partnersData = usePublishedData<Partner[]>('/api/partners')

  const serviceItems = Array.isArray(servicesData.data) ? servicesData.data : []
  const projectItems = Array.isArray(projectsData.data) ? projectsData.data : []
  const partnerItems = Array.isArray(partnersData.data) ? partnersData.data : []
  const featuredProjects = featuredIds
    .map(id => projectItems.find(project => String(project.id) === id))
    .filter((project): project is PublicProject => Boolean(project))

  const heroImage = content.hero_image_url || ''
  const heroTitle = pick(content, 'hero_title', language)
  const heroSubtitle = pick(content, 'hero_description', language)
  const badge = pick(content, 'hero_eyebrow', language)
  const primaryText = pick(content, 'hero_primary_btn_text', language)
  const primaryUrl = content.hero_primary_btn_url || ''
  const secondaryText = pick(content, 'hero_secondary_btn_text', language)
  const secondaryUrl = content.hero_secondary_btn_url || ''

  const stats: Array<[string, string]> = [
    [content.stats_years || '', pick(content, 'stats_years_label', language)],
    [content.stats_projects || '', pick(content, 'stats_projects_label', language)],
    [content.stats_provinces || '', pick(content, 'stats_provinces_label', language)],
    [content.stats_people || '', pick(content, 'stats_people_label', language)],
  ]
  const hasStats = stats.some(([value]) => value.trim())

  const introEyebrow = pick(content, 'about_eyebrow', language)
  const introTitle = pick(content, 'about_title', language)
  const introDescription = pick(content, 'about_description', language)
  const introImage = content.about_image_url || ''
  const hasIntro = Boolean(introEyebrow || introTitle || introDescription || introImage)

  const servicesEyebrow = pick(content, 'services_eyebrow', language)
  const servicesTitle = pick(content, 'services_title', language)
  const servicesDescription = pick(content, 'services_description', language)
  const hasServices = Boolean(servicesEyebrow || servicesTitle || servicesDescription || serviceItems.length)

  const projectsEyebrow = pick(content, 'projects_eyebrow', language)
  const projectsTitle = pick(content, 'projects_title', language)
  const projectsDescription = pick(content, 'projects_description', language)
  const hasProjects = Boolean(projectsEyebrow || projectsTitle || projectsDescription || featuredProjects.length)

  const partnersEyebrow = pick(content, 'partners_eyebrow', language)
  const partnersTitle = pick(content, 'partners_title', language)
  const partnersDescription = pick(content, 'partners_description', language)
  const hasPartners = Boolean(partnersEyebrow || partnersTitle || partnersDescription || partnerItems.length)

  const ctaEyebrow = pick(content, 'cta_eyebrow', language)
  const ctaTitle = pick(content, 'cta_title', language)
  const ctaDescription = pick(content, 'cta_description', language)
  const ctaButtonText = pick(content, 'cta_btn_text', language)
  const ctaButtonUrl = content.cta_btn_url || ''

  const seoTitle = (heroTitle.split('\n')[0] || '').trim() || (fa ? 'خانه' : 'Home')

  return (
    <main>
      <SEO title={seoTitle} description={heroSubtitle} />
      {settingsError ? (
        <ErrorState
          title={fa ? 'دریافت صفحه اصلی ناموفق بود.' : 'The homepage could not be loaded.'}
          text={fa ? 'اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.' : 'The server could not be reached. Please try again.'}
          retryLabel={fa ? 'تلاش مجدد' : 'Retry'}
          onRetry={loadSettings}
        />
      ) : settingsLoading ? (
        <LoadingState label={fa ? 'در حال بارگذاری صفحه اصلی...' : 'Loading homepage...'} />
      ) : (
        <>
          <section
            className="relative flex min-h-[calc(100vh-32px)] items-center overflow-hidden bg-cover bg-center text-white"
            style={{
              backgroundImage: heroImage
                ? `linear-gradient(90deg,rgba(11,122,59,.92),rgba(55,65,81,.52)),url(${heroImage})`
                : 'linear-gradient(90deg,rgba(11,122,59,.92),rgba(55,65,81,.52))',
            }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(201,162,39,.28),transparent_32%)]" />
            <Container className="relative py-28">
              {badge && <span dir={dir} className="text-[11px] font-bold uppercase tracking-[.24em] text-[#f0d77b]">{badge}</span>}
              {heroTitle && <h1 dir={dir} className="mt-7 max-w-5xl whitespace-pre-line font-display text-5xl leading-[.96] tracking-tight sm:text-7xl md:text-8xl">{heroTitle}</h1>}
              {heroSubtitle && <p dir={dir} className="mt-7 max-w-lg whitespace-pre-line text-lg leading-8 text-white/85">{heroSubtitle}</p>}
              {(primaryText && primaryUrl) || (secondaryText && secondaryUrl) ? (
                <div className="mt-10 flex flex-wrap gap-4">
                  {primaryText && primaryUrl && <Button href={primaryUrl} light>{primaryText}</Button>}
                  {secondaryText && secondaryUrl && <Button href={secondaryUrl}>{secondaryText}</Button>}
                </div>
              ) : null}
            </Container>
          </section>

          {hasStats && (
            <section className="bg-green py-12 text-white">
              <Container>
                <StatsCounter items={stats} />
              </Container>
            </section>
          )}

          {hasIntro && (
            <section className="py-24">
              <Container>
                <div className={`grid items-center gap-10 ${introImage ? 'md:grid-cols-2' : ''}`}>
                  <SectionHeading eyebrow={introEyebrow} title={introTitle} text={introDescription} />
                  {introImage && <img src={introImage} alt={introTitle} className="h-80 w-full object-cover md:h-[420px]" loading="lazy" />}
                </div>
              </Container>
            </section>
          )}

          {hasServices && (
            <section className="py-24">
              <Container>
                <SectionHeading eyebrow={servicesEyebrow} title={servicesTitle} text={servicesDescription} />
                {serviceItems.length > 0 && (
                  <div className="grid gap-1 bg-slate-200 md:grid-cols-3">
                    {serviceItems.map(service => (
                      <ServiceCard
                        key={service.id}
                        service={{ title: service.title, text: service.description || '', image: service.image_url || '', icon: service.icon || '' }}
                      />
                    ))}
                  </div>
                )}
              </Container>
            </section>
          )}

          {hasProjects && (
            <section className="bg-mist py-24">
              <Container>
                <SectionHeading eyebrow={projectsEyebrow} title={projectsTitle} text={projectsDescription} />
                {featuredProjects.length > 0 && (
                  <div className="grid gap-6 md:grid-cols-3">
                    {featuredProjects.map(project => (
                      <ProjectCard
                        key={project.id}
                        project={{
                          title: project.title,
                          location: project.location || '',
                          status: project.status || '',
                          progress: project.progress,
                          image: project.image_url || '',
                          description: project.description || '',
                        }}
                      />
                    ))}
                  </div>
                )}
              </Container>
            </section>
          )}

          {hasPartners && (
            <section className="py-24">
              <Container>
                <SectionHeading eyebrow={partnersEyebrow} title={partnersTitle} text={partnersDescription} centered />
                {partnerItems.length > 0 && (
                  <div className="grid grid-cols-2 gap-8 md:grid-cols-6">
                    {partnerItems.map(partner => (
                      <div className="flex h-20 items-center justify-center" key={partner.id}>
                        {partner.logo_url ? (
                          <img src={partner.logo_url} alt={partner.name} className="max-h-16 w-auto max-w-full object-contain" loading="lazy" />
                        ) : (
                          <span className="text-sm font-bold tracking-widest text-slate-400">{partner.name}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Container>
            </section>
          )}

          {ctaTitle && (
            <section className="bg-navy py-16 text-white">
              <Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div dir={dir}>
                  {ctaEyebrow && <span className="text-[11px] font-bold uppercase tracking-[.18em] text-[#e5c477]">{ctaEyebrow}</span>}
                  <h2 className="mt-3 font-display text-4xl">{ctaTitle}</h2>
                  {ctaDescription && <p className="mt-3 text-slate-300">{ctaDescription}</p>}
                </div>
                {ctaButtonText && ctaButtonUrl && <Button href={ctaButtonUrl} light>{ctaButtonText}</Button>}
              </Container>
            </section>
          )}
        </>
      )}
    </main>
  )
}
