'use client'

// ============================================================
// PAGE ACTUALITÉS & PUBLICATIONS
// actualités, communiqués, rapports, annonces, événements, témoignages
// ============================================================
import { useMemo, useState } from 'react'
import { Megaphone, FileDown, CalendarDays, Quote } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { PageHero, EmptyState, ListSkeleton } from '@/components/site/ui'
import { usePublicData, parseMedia } from '@/lib/client'
import { formatDate } from '@/lib/site'
import { FacebookPostsGrid } from './fb-posts'

const TYPES = [
  { value: 'ALL', label: 'Tout' },
  { value: 'ACTUALITE', label: 'Actualités' },
  { value: 'COMMUNIQUE', label: 'Communiqués' },
  { value: 'RAPPORT', label: 'Rapports' },
  { value: 'ANNONCE', label: 'Annonces' },
  { value: 'EVENEMENT', label: 'Événements' },
  { value: 'TEMOIGNAGE', label: 'Témoignages' },
]

const TYPE_STYLES: Record<string, string> = {
  ACTUALITE: 'bg-blue-50 text-[#1e4fa3] ring-blue-200',
  COMMUNIQUE: 'bg-red-50 text-[#c8102e] ring-red-200',
  RAPPORT: 'bg-slate-100 text-slate-700 ring-slate-200',
  ANNONCE: 'bg-amber-50 text-amber-700 ring-amber-200',
  EVENEMENT: 'bg-purple-50 text-purple-700 ring-purple-200',
  TEMOIGNAGE: 'bg-green-50 text-green-700 ring-green-200',
}

export default function ActualitesPage() {
  const { data, isLoading } = usePublicData('publications')
  const items = data?.items || []
  const [type, setType] = useState('ALL')
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null)

  const filtered = useMemo(
    () => (type === 'ALL' ? items : items.filter((p) => String(p.type) === type)),
    [items, type],
  )

  return (
    <>
      <PageHero
        badge="Actualités"
        title="Actualités & publications"
        subtitle="Communiqués officiels, rapports d’activités, annonces, événements et témoignages de l’organisation."
        image="/images/terrain/education-communautaire.webp"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Filtres par type */}
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setType(t.value)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  type === t.value
                    ? 'bg-[#c8102e] text-white shadow-md'
                    : 'bg-slate-100 text-[#14213d] hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <ListSkeleton count={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Megaphone className="h-7 w-7" />}
              title="Aucune publication dans cette rubrique"
              description="Les publications de l’organisation apparaîtront ici dès leur mise en ligne."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => {
                const images = parseMedia(p.images)
                const isTestimony = String(p.type) === 'TEMOIGNAGE'
                return (
                  <article
                    key={String(p.id)}
                    className={`flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 card-lift anim-fade-up anim-delay-${(i % 4) + 1}`}
                    onClick={() => setSelected(p)}
                  >
                    {images[0] ? (
                      <div className="zoom-media h-40 bg-slate-100">
                        <img src={images[0]} alt={String(p.title)} loading="lazy" className="h-full w-full object-cover" />
                      </div>
                    ) : isTestimony ? (
                      <div className="flex h-28 items-center justify-center bg-gradient-to-br from-[#0f766e] to-[#14213d]">
                        <Quote className="h-8 w-8 text-white/60" />
                      </div>
                    ) : (
                      <div className="flex h-28 items-center justify-center bg-gradient-to-br from-[#14213d] to-[#1e4fa3]">
                        <Megaphone className="h-8 w-8 text-white/50" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide ring-1 ${TYPE_STYLES[String(p.type)] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}>
                          {TYPES.find((t) => t.value === p.type)?.label || String(p.type)}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">
                          {formatDate(String(p.createdAt))}
                        </span>
                      </div>
                      <h2 className="mt-3 font-extrabold leading-snug text-[#14213d]">{String(p.title)}</h2>
                      {p.excerpt ? (
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                          {String(p.excerpt)}
                        </p>
                      ) : (
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                          {String(p.content)}
                        </p>
                      )}
                      {parseMedia(p.documents).length > 0 && (
                        <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[#1e4fa3]">
                          <FileDown className="h-3.5 w-3.5" />
                          {parseMedia(p.documents).length} document(s) téléchargeable(s)
                        </p>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {/* Publications Facebook */}
          <div className="mt-20">
            <h2 className="text-center text-2xl font-black text-[#14213d]">
              Depuis notre page Facebook
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-slate-600">
              Retrouvez aussi les publications récentes de notre page officielle.
            </p>
            <div className="mt-8">
              <FacebookPostsGrid limit={6} />
            </div>
          </div>
        </div>
      </section>

      {/* Fenêtre de lecture */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto nice-scroll">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide ring-1 ${TYPE_STYLES[String(selected.type)] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}>
                    {TYPES.find((t) => t.value === selected.type)?.label || String(selected.type)}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <CalendarDays className="h-3.5 w-3.5" /> {formatDate(String(selected.createdAt))}
                  </span>
                </div>
                <DialogTitle className="text-left text-xl font-black text-[#14213d]">
                  {String(selected.title)}
                </DialogTitle>
                {Boolean(selected.excerpt) && (
                  <DialogDescription className="text-left">{String(selected.excerpt)}</DialogDescription>
                )}
              </DialogHeader>
              {parseMedia(selected.images).length > 0 && (
                <div className="grid gap-2">
                  {parseMedia(selected.images).map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`${String(selected.title)} — image ${i + 1}`}
                      className="w-full rounded-xl object-cover"
                    />
                  ))}
                </div>
              )}
              <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {String(selected.content)}
              </div>
              {parseMedia(selected.documents).length > 0 && (
                <div className="space-y-2 rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                    Documents téléchargeables
                  </p>
                  {parseMedia(selected.documents).map((url, i) => (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-lg bg-white p-3 text-sm font-bold text-[#1e4fa3] ring-1 ring-slate-100 hover:bg-blue-50"
                      download
                    >
                      <FileDown className="h-4 w-4 shrink-0" />
                      <span className="truncate">Document {i + 1}</span>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
