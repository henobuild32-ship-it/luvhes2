'use client'

// ============================================================
// PAGE GALERIE : grille, albums, agrandissement au clic, vidéos
// ============================================================
import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, X, Images } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { PageHero, EmptyState, ListSkeleton } from '@/components/site/ui'
import { usePublicData } from '@/lib/client'

type Item = Record<string, unknown>

export default function GaleriePage() {
  const { data, isLoading } = usePublicData('gallery')
  const items = (data?.items || []) as Item[]

  const [album, setAlbum] = useState('ALL')
  const [lightbox, setLightbox] = useState<{ list: Item[]; index: number } | null>(null)

  const albums = useMemo(
    () => [...new Set(items.map((i) => String(i.album || 'Terrain')))],
    [items],
  )
  const filtered = useMemo(
    () => (album === 'ALL' ? items : items.filter((i) => String(i.album || 'Terrain') === album)),
    [items, album],
  )

  const move = (dir: 1 | -1) => {
    if (!lightbox) return
    const next = (lightbox.index + dir + lightbox.list.length) % lightbox.list.length
    setLightbox({ ...lightbox, index: next })
  }

  const current = lightbox ? lightbox.list[lightbox.index] : null

  return (
    <>
      <PageHero
        badge="En images"
        title="Galerie photos & vidéos"
        subtitle="Les moments forts de nos actions : foires, formations, visites à domicile et journées communautaires."
        image="/images/terrain/visite-vulnerables-1.webp"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Albums */}
          {albums.length > 1 && (
            <div className="mb-8 flex flex-wrap justify-center gap-2">
              {['ALL', ...albums].map((a) => (
                <button
                  key={a}
                  onClick={() => setAlbum(a)}
                  className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                    album === a
                      ? 'bg-[#c8102e] text-white shadow-md'
                      : 'bg-slate-100 text-[#14213d] hover:bg-slate-200'
                  }`}
                >
                  {a === 'ALL' ? 'Tous les albums' : a}
                </button>
              ))}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-100 sm:h-60" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Images className="h-7 w-7" />}
              title="Galerie en préparation"
              description="Les photographies et vidéos de nos actions seront publiées ici."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {filtered.map((g, i) => (
                <button
                  key={String(g.id)}
                  onClick={() => setLightbox({ list: filtered, index: i })}
                  className={`zoom-media group relative overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-100 anim-fade-up anim-delay-${(i % 4) + 1} ${i % 7 === 0 ? 'col-span-2 aspect-[2/1] lg:aspect-[2/1]' : 'aspect-square'}`}
                  aria-label={`Agrandir : ${String(g.title)}`}
                >
                  {g.mediaType === 'VIDEO' ? (
                    <>
                      <video
                        src={String(g.url)}
                        className="absolute inset-0 h-full w-full object-cover"
                        preload="metadata"
                        muted
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/30 transition group-hover:bg-black/10">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 shadow-lg">
                          <Play className="ml-0.5 h-5 w-5 text-[#c8102e]" />
                        </span>
                      </span>
                    </>
                  ) : (
                    <img
                      src={String(g.url)}
                      alt={String(g.title)}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3 pt-8 text-left">
                    <span className="block text-xs font-bold text-white sm:text-sm">{String(g.title)}</span>
                    {Boolean(g.caption) && (
                      <span className="mt-0.5 hidden text-[11px] leading-snug text-white/75 line-clamp-2 sm:block">
                        {String(g.caption)}
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Visionneuse : agrandissement + navigation */}
      <Dialog open={Boolean(lightbox)} onOpenChange={(o) => !o && setLightbox(null)}>
        <DialogContent aria-describedby={undefined} className="max-w-5xl border-none bg-black/90 p-2 sm:p-3">
          <DialogTitle className="sr-only">
            {current ? `Vue agrandie : ${String(current.title)}` : 'Vue agrandie'}
          </DialogTitle>
          {current && (
            <div className="relative">
              {String(current.mediaType) === 'VIDEO' ? (
                <video
                  src={String(current.url)}
                  controls
                  autoPlay
                  className="max-h-[75vh] w-full rounded-lg"
                />
              ) : (
                <img
                  src={String(current.url)}
                  alt={String(current.title)}
                  className="max-h-[75vh] w-full rounded-lg object-contain"
                />
              )}
              <button
                onClick={() => setLightbox(null)}
                className="absolute -top-3 right-0 rounded-full bg-black/70 p-2 text-white hover:bg-black sm:-right-3"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="mt-2 flex items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">{String(current.title)}</p>
                  {Boolean(current.caption) && (
                    <p className="truncate text-xs text-white/70">{String(current.caption)}</p>
                  )}
                </div>
                {lightbox && lightbox.list.length > 1 && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => move(-1)}
                      className="rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
                      aria-label="Précédent"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <span className="text-xs font-bold text-white/80">
                      {lightbox.index + 1}/{lightbox.list.length}
                    </span>
                    <button
                      onClick={() => move(1)}
                      className="rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
                      aria-label="Suivant"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
