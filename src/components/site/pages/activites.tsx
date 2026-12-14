'use client'

// ============================================================
// PAGE ACTIVITÉS (actions réalisées sur le terrain)
// ============================================================
import { useState } from 'react'
import { CalendarDays, MapPin, Users2, CheckCircle2, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { PageHero, ListSkeleton, EmptyState } from '@/components/site/ui'
import { usePublicData, parseMedia } from '@/lib/client'
import { formatDate } from '@/lib/site'

export default function ActivitesPage() {
  const { data, isLoading } = usePublicData('activities')
  const items = data?.items || []
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number; title: string } | null>(null)

  const move = (dir: 1 | -1) => {
    if (!lightbox) return
    const next = (lightbox.index + dir + lightbox.images.length) % lightbox.images.length
    setLightbox({ ...lightbox, index: next })
  }

  return (
    <>
      <PageHero
        badge="Terrain"
        title="Nos activités"
        subtitle="Les actions réalisées sur le terrain : dates, lieux, personnes concernées et résultats obtenus."
        image="/images/terrain/education-communautaire.webp"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {isLoading ? (
            <ListSkeleton count={6} />
          ) : items.length === 0 ? (
            <EmptyState
              title="Aucune activité publiée pour le moment"
              description="Nos actions de terrain seront relatées ici : dates, lieux, bénéficiaires et résultats."
            />
          ) : (
            <div className="space-y-8">
              {items.map((a, i) => {
                const images = parseMedia(a.images)
                return (
                  <article
                    key={String(a.id)}
                    className={`grid gap-0 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100 card-lift lg:grid-cols-5 ${i % 2 === 1 ? 'lg:[&>figure]:order-2' : ''}`}
                  >
                    <figure className="zoom-media relative min-h-56 bg-slate-100 lg:col-span-2">
                      {images[0] ? (
                        <img
                          src={images[0]}
                          alt={String(a.title)}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-[#c8102e] to-[#f5b301]" />
                      )}
                    </figure>
                    <div className="p-6 sm:p-8 lg:col-span-3">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-[#c8102e]">
                          <CalendarDays className="h-4 w-4" /> {formatDate(String(a.date))}
                        </span>
                        {Boolean(a.location) && (
                          <span className="flex items-center gap-1.5 text-[#1e4fa3]">
                            <MapPin className="h-4 w-4" /> {String(a.location)}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-3 text-xl font-black text-[#14213d]">{String(a.title)}</h2>
                      <p className="mt-2 leading-relaxed text-slate-700">{String(a.summary)}</p>
                      {Boolean(a.people) && (
                        <p className="mt-3 flex items-start gap-2 text-sm text-slate-600">
                          <Users2 className="mt-0.5 h-4 w-4 shrink-0 text-[#b98200]" />
                          <span><strong className="text-[#14213d]">Personnes concernées :</strong> {String(a.people)}</span>
                        </p>
                      )}
                      {Boolean(a.results) && (
                        <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                          <span><strong className="text-[#14213d]">Résultats obtenus :</strong> {String(a.results)}</span>
                        </p>
                      )}
                      {images.length > 0 && (
                        <div className="mt-4 flex gap-2 overflow-x-auto nice-scroll pb-1">
                          {images.map((src, j) => (
                            <button
                              key={j}
                              onClick={() => setLightbox({ images, index: j, title: String(a.title) })}
                              className="shrink-0"
                              aria-label={`Agrandir la photo ${j + 1}`}
                            >
                              <img
                                src={src}
                                alt={`${String(a.title)} — photo ${j + 1}`}
                                loading="lazy"
                                className="h-16 w-24 rounded-lg object-cover ring-1 ring-slate-200 transition hover:ring-[#c8102e]"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Visionneuse photo */}
      <Dialog open={Boolean(lightbox)} onOpenChange={(o) => !o && setLightbox(null)}>
        <DialogContent aria-describedby={undefined} className="max-w-4xl border-none bg-black/90 p-2">
          <DialogTitle className="sr-only">{lightbox ? lightbox.title : 'Vue agrandie'}</DialogTitle>
          {lightbox && (
            <div className="relative">
              <img
                src={lightbox.images[lightbox.index]}
                alt={lightbox.title}
                className="max-h-[75vh] w-full rounded-lg object-contain"
              />
              <button
                onClick={() => setLightbox(null)}
                className="absolute -top-2 right-0 rounded-full bg-black/60 p-2 text-white hover:bg-black sm:-right-2"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
              {lightbox.images.length > 1 && (
                <>
                  <button
                    onClick={() => move(-1)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white hover:bg-white/35"
                    aria-label="Photo précédente"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    onClick={() => move(1)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white hover:bg-white/35"
                    aria-label="Photo suivante"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                  <p className="mt-2 text-center text-xs text-white/70">
                    {lightbox.index + 1} / {lightbox.images.length}
                  </p>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
