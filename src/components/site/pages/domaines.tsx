'use client'

// ============================================================
// PAGE DOMAINES D'INTERVENTION (contenu géré par l'administration)
// ============================================================
import { GraduationCap, HeartPulse, Utensils, Sparkles, HandHeart, Users2, Leaf, Scale, HeartHandshake } from 'lucide-react'
import { PageHero, ListSkeleton, EmptyState } from '@/components/site/ui'
import { usePublicData } from '@/lib/client'
import { navigate } from '@/lib/router'
import { Button } from '@/components/ui/button'

const ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  GraduationCap, HeartPulse, Utensils, Sparkles, HandHeart, Users2, Leaf, Scale, HeartHandshake,
}

export default function DomainesPage() {
  const { data, isLoading } = usePublicData('domains')
  const items = data?.items || []

  return (
    <>
      <PageHero
        badge="Nos actions"
        title="Nos domaines d’intervention"
        subtitle="Éducation, santé, agriculture, solidarité, autonomisation… des secteurs d’activité complémentaires au service des familles."
        image="/images/terrain/agriculture-familiale.webp"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {isLoading ? (
            <ListSkeleton count={6} />
          ) : items.length === 0 ? (
            <EmptyState
              title="Contenu en préparation"
              description="Nos domaines d’intervention seront publiés très prochainement."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((d, i) => {
                const Icon = ICONS[String(d.icon)] || HeartHandshake
                const color = String(d.color)
                return (
                  <article
                    key={String(d.id)}
                    className={`group rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 card-lift anim-fade-up anim-delay-${(i % 4) + 1}`}
                  >
                    <div className="inline-flex rounded-xl p-3.5 transition-transform group-hover:scale-110" style={{ backgroundColor: `${color}14` }}>
                      <Icon className="h-7 w-7" style={{ color }} />
                    </div>
                    <h2 className="mt-4 text-lg font-extrabold text-[#14213d]">{String(d.title)}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{String(d.description)}</p>
                  </article>
                )
              })}
            </div>
          )}

          <div className="mt-14 rounded-3xl p-[1.5px]" style={{ background: 'var(--luvhes-gradient-red)' }}>
            <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-8 text-center sm:flex-row sm:text-left">
              <HeartHandshake className="h-10 w-10 shrink-0 text-[#c8102e]" />
              <div className="flex-1">
                <h2 className="font-black text-[#14213d]">Vous voulez soutenir un de nos domaines ?</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Par un don, un partenariat ou du bénévolat, vous faites avancer nos actions.
                </p>
              </div>
              <Button
                onClick={() => navigate('/faire-un-don')}
                className="rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white"
              >
                Soutenir nos actions
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
