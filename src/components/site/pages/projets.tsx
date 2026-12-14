'use client'

// ============================================================
// PAGE PROJETS : filtres (catégorie, localisation, statut) + détail
// ============================================================
import { useMemo, useState } from 'react'
import { MapPin, CalendarRange, Wallet, Target, Handshake, X, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { PageHero, ListSkeleton, EmptyState, StatusBadge } from '@/components/site/ui'
import { usePublicData, parseMedia } from '@/lib/client'
import { formatDate } from '@/lib/site'

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tous les statuts' },
  { value: 'PREPARATION', label: 'En préparation' },
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'TERMINE', label: 'Terminé' },
  { value: 'SUSPENDU', label: 'Suspendu' },
]

export default function ProjetsPage() {
  const { data, isLoading } = usePublicData('projects')
  const items = data?.items || []

  const [q, setQ] = useState('')
  const [status, setStatus] = useState('ALL')
  const [category, setCategory] = useState('ALL')
  const [location, setLocation] = useState('ALL')
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null)

  const categories = useMemo(
    () => [...new Set(items.map((p) => String(p.category || '')).filter(Boolean))],
    [items],
  )
  const locations = useMemo(
    () => [...new Set(items.map((p) => String(p.location || '')).filter(Boolean))],
    [items],
  )

  const filtered = useMemo(
    () =>
      items.filter((p) => {
        const hay = `${p.title} ${p.description} ${p.category || ''} ${p.location || ''}`.toLowerCase()
        if (q && !hay.includes(q.toLowerCase())) return false
        if (status !== 'ALL' && p.status !== status) return false
        if (category !== 'ALL' && String(p.category || '') !== category) return false
        if (location !== 'ALL' && String(p.location || '') !== location) return false
        return true
      }),
    [items, q, status, category, location],
  )

  return (
    <>
      <PageHero
        badge="Projets"
        title="Nos projets"
        subtitle="Chaque projet répond à un besoin identifié avec les communautés : voici leurs objectifs, leurs partenaires et leurs résultats."
        image="/images/terrain/foire-communautaire.jpg"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Filtres */}
          <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher un projet…"
                className="pl-9 bg-white"
                aria-label="Rechercher un projet"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-white" aria-label="Filtrer par catégorie">
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Toutes les catégories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="bg-white" aria-label="Filtrer par localisation">
                <SelectValue placeholder="Localisation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Toutes les localisations</SelectItem>
                {locations.map((l) => (
                  <SelectItem key={l} value={l}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="bg-white" aria-label="Filtrer par statut">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Liste */}
          {isLoading ? (
            <div className="mt-10"><ListSkeleton count={6} /></div>
          ) : filtered.length === 0 ? (
            <div className="mt-10">
              <EmptyState
                title={items.length === 0 ? 'Aucun projet publié pour le moment' : 'Aucun projet ne correspond aux filtres'}
                description={
                  items.length === 0
                    ? 'Les projets de l’organisation seront présentés ici dès leur publication.'
                    : 'Modifiez la recherche ou réinitialisez les filtres.'
                }
              />
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => {
                const images = parseMedia(p.images)
                return (
                  <article
                    key={String(p.id)}
                    className="flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 card-lift"
                    onClick={() => setSelected(p)}
                  >
                    <div className="zoom-media h-44 bg-slate-100">
                      {images[0] ? (
                        <img src={images[0]} alt={String(p.title)} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#14213d] to-[#1e4fa3]">
                          <Target className="h-10 w-10 text-white/40" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={String(p.status)} />
                        {Boolean(p.category) && (
                          <span className="truncate text-xs font-semibold text-slate-400">{String(p.category)}</span>
                        )}
                      </div>
                      <h2 className="mt-3 text-lg font-extrabold leading-snug text-[#14213d]">{String(p.title)}</h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                        {String(p.description)}
                      </p>
                      {Boolean(p.location) && (
                        <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-[#c8102e]" /> {String(p.location)}
                        </p>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Fenêtre de détail */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto nice-scroll">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={String(selected.status)} />
                  {Boolean(selected.category) && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                      {String(selected.category)}
                    </span>
                  )}
                </div>
                <DialogTitle className="text-left text-xl font-black text-[#14213d]">
                  {String(selected.title)}
                </DialogTitle>
                <DialogDescription className="text-left">
                  {selected.location ? `Localisation : ${String(selected.location)}` : 'Projet de l’ONGD LUVHES FAMILLE ESENGO'}
                </DialogDescription>
              </DialogHeader>

              {parseMedia(selected.images).length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {parseMedia(selected.images).map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`${String(selected.title)} — photo ${i + 1}`}
                      className="h-32 w-full rounded-xl object-cover sm:h-40"
                    />
                  ))}
                </div>
              )}

              <div className="space-y-4 text-sm leading-relaxed text-slate-700">
                <p className="whitespace-pre-line">{String(selected.description)}</p>

                {Boolean(selected.objectives) && (
                  <div>
                    <p className="flex items-center gap-2 font-extrabold text-[#14213d]">
                      <Target className="h-4 w-4 text-[#c8102e]" /> Objectifs
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-slate-600">{String(selected.objectives)}</p>
                  </div>
                )}

                <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                  {Boolean(selected.startDate) && (
                    <p className="flex items-center gap-2 text-slate-600">
                      <CalendarRange className="h-4 w-4 text-[#1e4fa3]" />
                      Lancé le {formatDate(String(selected.startDate))}
                    </p>
                  )}
                  {Boolean(selected.endDate) && (
                    <p className="flex items-center gap-2 text-slate-600">
                      <CalendarRange className="h-4 w-4 text-[#1e4fa3]" />
                      Clôture prévue : {formatDate(String(selected.endDate))}
                    </p>
                  )}
                  {selected.budget !== null && selected.budget !== undefined && String(selected.budget) !== '' && (
                    <p className="flex items-center gap-2 text-slate-600">
                      <Wallet className="h-4 w-4 text-[#b98200]" />
                      Budget : {Number(selected.budget).toLocaleString('fr-FR')} {String(selected.currency || 'USD')}
                    </p>
                  )}
                  {Boolean(selected.partners) && (
                    <p className="flex items-start gap-2 text-slate-600">
                      <Handshake className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" />
                      Partenaires : {String(selected.partners)}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
