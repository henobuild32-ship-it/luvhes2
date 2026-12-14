'use client'

// ============================================================
// PAGE D'ACCUEIL
// ============================================================
import { ArrowRight, HeartHandshake, Users2, HandHeart, Megaphone, Camera, GraduationCap, HeartPulse, Utensils, Sparkles, Leaf, Scale } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SectionHeading, ListSkeleton, EmptyState, StatusBadge } from '@/components/site/ui'
import { usePublicData, parseMedia } from '@/lib/client'
import { navigate } from '@/lib/router'
import { SITE } from '@/lib/site'
import { FacebookPostsGrid } from './fb-posts'

export default function HomePage() {
  return (
    <>
      <Hero />
      <KeyFigures />
      <DomainsPreview />
      <ProjectsPreview />
      <ActivitiesPreview />
      <TerrainPhotos />
      <NewsPreview />
      <FacebookSection />
      <VolunteerCall />
    </>
  )
}

/* ---------------- HERO ---------------- */
function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0e1830]" aria-label="Présentation">
      {/* Photographie réelle du terrain */}
      <img
        src="/images/terrain/foire-communautaire.jpg"
        alt="Foire communautaire organisée par l’ONGD LUVHES FAMILLE ESENGO"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0" style={{ background: 'var(--luvhes-gradient-hero)' }} aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-32 sm:pt-44 pb-20 sm:pb-28">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-amber-300 ring-1 ring-white/20 anim-fade-up backdrop-blur">
            <HeartHandshake className="h-4 w-4" />
            Organisation Non Gouvernementale de Développement · RDC
          </span>
          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.08] anim-fade-up anim-delay-1">
            Ensemble pour la famille, l’espoir et le développement
          </h1>
          <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-200 anim-fade-up anim-delay-2">
            L’ONGD <strong className="text-white">LUVHES FAMILLE ESENGO</strong> accompagne les familles
            vulnérables, les femmes et les jeunes en République Démocratique du Congo :
            éducation, santé, solidarité et autonomisation économique.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 anim-fade-up anim-delay-3">
            <Button
              size="lg"
              onClick={() => navigate('/domaines')}
              className="rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white shadow-xl h-12 px-7 text-base"
            >
              Découvrir nos actions <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              onClick={() => navigate('/faire-un-don')}
              variant="outline"
              className="rounded-full bg-white/10 text-white border-white/40 hover:bg-white hover:text-[#14213d] h-12 px-7 text-base backdrop-blur"
            >
              <HandHeart className="mr-2 h-5 w-5" /> Soutenir notre mission
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#f5b301] via-[#c8102e] to-[#1e4fa3]" />
    </section>
  )
}

/* ---------------- POINTS CLÉS (sans chiffres inventés) ---------------- */
function KeyFigures() {
  const figures = [
    { value: 'Plusieurs', label: 'Domaines d’intervention' },
    { value: 'Plusieurs', label: 'Projets' },
    { value: 'Plusieurs', label: 'Activités réalisées' },
  ]
  return (
    <section className="relative -mt-8 px-4 sm:px-6" aria-label="Points clés">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white shadow-xl ring-1 ring-slate-100">
        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {figures.map((f, i) => (
            <div key={f.label} className={`p-5 sm:p-7 text-center anim-fade-up anim-delay-${i + 1}`}>
              <p className="text-2xl sm:text-3xl font-black text-[#c8102e]">{f.value}</p>
              <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-500">{f.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- DOMAINES ---------------- */
function DomainsPreview() {
  const { data, isLoading } = usePublicData('domains')
  const items = (data?.items || []).slice(0, 6)
  return (
    <section className="bg-slate-50 py-14 sm:py-20" aria-label="Nos domaines d'intervention">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge="Nos actions"
          title="Nos domaines d’intervention"
          subtitle="Des programmes concrets, pensés pour les besoins réels des familles congolaises."
        />
        {isLoading ? (
          <div className="mt-12"><ListSkeleton /></div>
        ) : items.length === 0 ? (
          <div className="mt-12">
            <EmptyState title="Contenu en préparation" description="Nos domaines d’intervention seront publiés très prochainement." />
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((d) => (
              <article
                key={String(d.id)}
                className="group rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 card-lift cursor-pointer"
                onClick={() => navigate('/domaines')}
              >
                <div
                  className="inline-flex rounded-xl p-3.5"
                  style={{ backgroundColor: `${String(d.color)}14` }}
                >
                  <span className="block h-7 w-7 rounded" style={{ color: String(d.color) }}>
                    <IconPlaceholder name={String(d.icon)} color={String(d.color)} />
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-[#14213d]">{String(d.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">{String(d.description)}</p>
              </article>
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <Button
            variant="outline"
            onClick={() => navigate('/domaines')}
            className="rounded-full border-[#14213d]/20 text-[#14213d] hover:bg-[#14213d] hover:text-white"
          >
            Tous nos domaines <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}

function IconPlaceholder({ name, color }: { name: string; color: string }) {
  const map: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
    GraduationCap, HeartPulse, Utensils, Sparkles, HandHeart, Users2, Leaf, Scale, HeartHandshake,
  }
  const Icon = map[name] || HeartHandshake
  return <Icon className="h-7 w-7" style={{ color }} />
}

/* ---------------- PROJETS ---------------- */
function ProjectsPreview() {
  const { data, isLoading } = usePublicData('projects')
  const items = (data?.items || []).slice(0, 3)
  return (
    <section className="bg-white py-14 sm:py-20" aria-label="Nos projets en cours">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge="Projets"
          title="Nos projets"
          subtitle="Chaque projet répond à un besoin identifié avec les communautés et les autorités locales."
        />
        {isLoading ? (
          <div className="mt-12"><ListSkeleton count={3} /></div>
        ) : items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="Aucun projet publié pour le moment"
              description="Les projets de l’organisation seront présentés ici dès leur publication."
            />
          </div>
        ) : (
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {items.map((p) => {
              const images = parseMedia(p.images)
              return (
                <article key={String(p.id)} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 card-lift">
                  <div className="zoom-media h-44 bg-slate-100">
                    {images[0] ? (
                      <img src={images[0]} alt={String(p.title)} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#14213d] to-[#1e4fa3]">
                        <HeartHandshake className="h-10 w-10 text-white/40" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={String(p.status)} />
                      {Boolean(p.category) && (
                        <span className="truncate text-xs font-semibold text-slate-400">{String(p.category)}</span>
                      )}
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-[#14213d] leading-snug">{String(p.title)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">{String(p.description)}</p>
                  </div>
                </article>
              )
            })}
          </div>
        )}
        <div className="mt-10 text-center">
          <Button
            variant="outline"
            onClick={() => navigate('/projets')}
            className="rounded-full border-[#14213d]/20 text-[#14213d] hover:bg-[#14213d] hover:text-white"
          >
            Tous nos projets <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}

/* ---------------- ACTIVITÉS ---------------- */
function ActivitiesPreview() {
  const { data, isLoading } = usePublicData('activities')
  const items = (data?.items || []).slice(0, 3)
  return (
    <section className="bg-slate-50 py-14 sm:py-20" aria-label="Nos dernières activités">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge="Terrain"
          title="Nos dernières activités"
          subtitle="Ce que nous faisons, où nous le faisons, et ce que nous changeons."
        />
        {isLoading ? (
          <div className="mt-12"><ListSkeleton count={3} /></div>
        ) : items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="Aucune activité publiée pour le moment"
              description="Nos actions de terrain seront relatées ici : dates, lieux et résultats."
            />
          </div>
        ) : (
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {items.map((a) => {
              const images = parseMedia(a.images)
              return (
                <article key={String(a.id)} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 card-lift">
                  <div className="zoom-media h-40 bg-slate-100">
                    {images[0] ? (
                      <img src={images[0]} alt={String(a.title)} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#c8102e] to-[#f5b301]">
                        <HandHeart className="h-10 w-10 text-white/50" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-bold text-[#c8102e]">
                      {new Date(String(a.date)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      {a.location ? ` · ${String(a.location)}` : ''}
                    </p>
                    <h3 className="mt-2 text-lg font-extrabold text-[#14213d] leading-snug">{String(a.title)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">{String(a.summary)}</p>
                  </div>
                </article>
              )
            })}
          </div>
        )}
        <div className="mt-10 text-center">
          <Button
            variant="outline"
            onClick={() => navigate('/activites')}
            className="rounded-full border-[#14213d]/20 text-[#14213d] hover:bg-[#14213d] hover:text-white"
          >
            Toutes nos activités <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}

/* ---------------- PHOTOS DU TERRAIN ---------------- */
function TerrainPhotos() {
  const { data, isLoading } = usePublicData('gallery')
  const items = (data?.items || []).filter((g) => g.mediaType !== 'VIDEO').slice(0, 6)
  return (
    <section className="bg-white py-14 sm:py-20" aria-label="Photos du terrain">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge="En images"
          title="Nos actions sur le terrain"
          subtitle="Des visages, des mains qui aident, des familles qui avancent."
        />
        {isLoading ? (
          <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-100 sm:h-56" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="Galerie en préparation"
              description="Les photographies de nos actions seront publiées ici."
            />
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {items.map((g, i) => (
              <figure
                key={String(g.id)}
                className={`zoom-media relative overflow-hidden rounded-2xl shadow-sm ${i === 0 ? 'col-span-2 lg:col-span-1 lg:row-span-2 aspect-square lg:aspect-auto' : 'aspect-square'}`}
              >
                <img
                  src={String(g.url)}
                  alt={String(g.title)}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
                  <p className="text-xs sm:text-sm font-bold text-white line-clamp-1">{String(g.title)}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <Button
            variant="outline"
            onClick={() => navigate('/galerie')}
            className="rounded-full border-[#14213d]/20 text-[#14213d] hover:bg-[#14213d] hover:text-white"
          >
            <Camera className="mr-2 h-4 w-4" /> Voir la galerie complète
          </Button>
        </div>
      </div>
    </section>
  )
}

/* ---------------- ACTUALITÉS ---------------- */
function NewsPreview() {
  const { data, isLoading } = usePublicData('publications')
  const items = (data?.items || []).slice(0, 3)
  return (
    <section className="bg-slate-50 py-14 sm:py-20" aria-label="Dernières actualités">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge="Actualités"
          title="Dernières publications"
          subtitle="Communiqués, rapports, annonces et témoignages de l’organisation."
        />
        {isLoading ? (
          <div className="mt-12"><ListSkeleton count={3} /></div>
        ) : items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="Aucune publication pour le moment"
              description="Les actualités de l’organisation apparaîtront ici."
            />
          </div>
        ) : (
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {items.map((p) => (
              <article key={String(p.id)} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 card-lift">
                <div className="flex items-center gap-2 text-xs font-bold text-[#c8102e]">
                  <Megaphone className="h-3.5 w-3.5" />
                  {new Date(String(p.createdAt)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#14213d] leading-snug">{String(p.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                  {String(p.excerpt || p.content)}
                </p>
              </article>
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <Button
            variant="outline"
            onClick={() => navigate('/actualites')}
            className="rounded-full border-[#14213d]/20 text-[#14213d] hover:bg-[#14213d] hover:text-white"
          >
            Toutes les actualités <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}

/* ---------------- FACEBOOK ---------------- */
function FacebookSection() {
  return (
    <section className="bg-white py-14 sm:py-20" aria-label="Publications Facebook">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          badge="Réseaux sociaux"
          title="Suivez-nous sur Facebook"
          subtitle={`Les publications de notre page officielle, également visibles sur le site.`}
        />
        <div className="mt-12">
          <FacebookPostsGrid limit={6} />
        </div>
        <div className="mt-10 text-center">
          <a
            href={SITE.facebook}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1877f2] px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#0f63c4] transition-colors"
          >
            Visiter notre page Facebook
          </a>
        </div>
      </div>
    </section>
  )
}

/* ---------------- APPEL AUX BÉNÉVOLES ---------------- */
function VolunteerCall() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-24" style={{ background: 'var(--luvhes-gradient-navy)' }} aria-label="Devenir bénévole">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <Users2 className="mx-auto h-12 w-12 text-amber-300 anim-float" />
          <h2 className="mt-6 text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight anim-fade-up">
            Devenez bénévole de l’espoir
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-300 anim-fade-up anim-delay-1">
            Étudiants, professionnels, jeunes retraités… vos compétences peuvent changer des vies.
            Rejoignez les volontaires qui font vivre nos actions au quotidien.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3 anim-fade-up anim-delay-2">
            <Button
              size="lg"
              onClick={() => navigate('/benevolat')}
              className="rounded-full bg-[#f5b301] hover:bg-[#d99a00] text-[#14213d] font-extrabold shadow-xl h-12 px-7 text-base"
            >
              <HandHeart className="mr-2 h-5 w-5" /> Devenir bénévole
            </Button>
            <Button
              size="lg"
              onClick={() => navigate('/faire-un-don')}
              variant="outline"
              className="rounded-full border-white/40 bg-transparent text-white hover:bg-white hover:text-[#14213d] h-12 px-7 text-base"
            >
              Faire un don
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
