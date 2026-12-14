'use client'

// ============================================================
// PAGE À PROPOS : historique, vision, mission, objectifs, valeurs,
// philosophie, zone d'intervention, organigramme, équipe dirigeante
// ============================================================
import { Target, Eye, Gem, MapPin, UserRound, Compass, Building2, Users2 } from 'lucide-react'
import { PageHero } from '@/components/site/ui'
import { usePublicData } from '@/lib/client'
import { SITE } from '@/lib/site'

const VALEURS = [
  { name: 'Amour', desc: 'Chaque personne est accueillie avec chaleur et dignité.' },
  { name: 'Solidarité', desc: 'Nous nous levons ensemble, personne n’est laissé de côté.' },
  { name: 'Intégrité', desc: 'Transparence totale dans la gestion des dons et des projets.' },
  { name: 'Espérance', desc: '« Esengo » — la joie — guide chacune de nos actions.' },
]

const OBJECTIFS = [
  'Soutenir les familles vulnérables : orphelins, veuves, personnes âgées et personnes vivant avec un handicap.',
  'Favoriser la scolarisation et l’encadrement des enfants défavorisés.',
  'Promouvoir la santé communautaire, l’hygiène et la nutrition.',
  'Renforcer l’autonomisation économique des femmes et des jeunes par la formation et les AGR.',
]

const PHILOSOPHIE = [
  {
    icon: Compass,
    title: 'La famille au centre',
    text: 'Toute action commence par l’écoute de la famille : ses besoins, ses forces et ses propres solutions.',
  },
  {
    icon: Users2,
    title: 'Faire avec, pas à la place',
    text: 'Nous renforçons les capacités des communautés pour qu’elles deviennent actrices de leur propre développement.',
  },
  {
    icon: Building2,
    title: 'Rigueur et transparence',
    text: 'Chaque don reçu est enregistré, vérifié et affecté à l’action pour laquelle il a été donné.',
  },
]

export default function AProposPage() {
  const { data, isLoading } = usePublicData('team')
  const team = data?.items || []
  const direction = team.filter((m) => Number(m.level) === 1)
  const coordination = team.filter((m) => Number(m.level) === 2)
  const equipe = team.filter((m) => Number(m.level) >= 3)

  const MemberCard = ({ m, big = false }: { m: Record<string, unknown>; big?: boolean }) => (
    <article
      className={`flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 card-lift ${big ? 'sm:p-6' : ''}`}
    >
      {m.photo ? (
        <img
          src={String(m.photo)}
          alt={String(m.name)}
          className={`${big ? 'h-20 w-20' : 'h-14 w-14'} rounded-full object-cover ring-2 ring-amber-300/60`}
        />
      ) : (
        <div
          className={`${big ? 'h-20 w-20 text-2xl' : 'h-14 w-14 text-lg'} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#14213d] to-[#1e4fa3] font-black text-white`}
        >
          {String(m.name)
            .split(' ')
            .filter((w) => w.length > 1)
            .slice(0, 2)
            .map((w) => w[0])
            .join('')}
        </div>
      )}
      <div className="min-w-0">
        <p className={`font-extrabold text-[#14213d] ${big ? 'text-lg' : ''}`}>{String(m.name)}</p>
        <p className="text-sm font-semibold text-[#c8102e]">{String(m.role)}</p>
        {Boolean(m.bio) && <p className="mt-1 text-xs leading-relaxed text-slate-500">{String(m.bio)}</p>}
      </div>
    </article>
  )

  return (
    <>
      <PageHero
        badge="Qui sommes-nous"
        title="À propos de l’ONGD LUVHES FAMILLE ESENGO"
        subtitle="Une organisation congolaise née de l’amour de la famille, au service des familles et des communautés de la République Démocratique du Congo."
        image="/images/terrain/education-communautaire.webp"
      />

      <section className="bg-white py-14 sm:py-20" aria-label="Historique et mission">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            {/* Historique */}
            <div className="space-y-5 anim-fade-up">
              <h2 className="text-2xl sm:text-3xl font-black text-[#14213d]">
                Notre histoire, notre raison d’être
              </h2>
              <p className="leading-relaxed text-slate-700">
                <strong>ONGD LUVHES FAMILLE ESENGO</strong> est une Organisation Non Gouvernementale
                de Développement (ONGD) congolaise. Son nom porte sa mission :{' '}
                <strong>LUVHES</strong>, l’engagement envers la famille, et <strong>ESENGO</strong>,
                « la joie » en lingala — car une famille soutenue est une famille qui sourit à nouveau.
              </p>
              <p className="leading-relaxed text-slate-700">
                Nous accompagnons les familles vulnérables, les femmes, les enfants et les jeunes dans
                leur quotidien : soutien scolaire, promotion de la santé, aide alimentaire,
                autonomisation économique et sensibilisation communautaire. Nos actions sont menées au
                plus près des communautés, en partenariat avec les autorités locales, les églises et
                les bonnes volontés.
              </p>
              <p className="leading-relaxed text-slate-700">
                Reconnue comme ONGD en République Démocratique du Congo, l’organisation vit grâce aux
                dons de personnes de bonne volonté, aux cotisations des membres et aux partenariats.
                Chaque contribution est comptabilisée avec transparence et utilisée là où le besoin
                est le plus grand.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#14213d]/20 px-3 py-1 text-sm font-semibold text-[#14213d]">
                  <MapPin className="h-3.5 w-3.5" /> {SITE.country}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#14213d]/20 px-3 py-1 text-sm font-semibold text-[#14213d]">
                  <UserRound className="h-3.5 w-3.5" /> {SITE.representativeRole} : {SITE.representative}
                </span>
              </div>
            </div>

            {/* Mission / Vision / Valeurs */}
            <div className="space-y-4 anim-fade-up anim-delay-1">
              <div className="rounded-2xl p-[1.5px] shadow-lg" style={{ background: 'var(--luvhes-gradient-red)' }}>
                <div className="flex gap-4 rounded-2xl bg-white p-6">
                  <div className="shrink-0 rounded-xl bg-red-50 p-3 h-fit">
                    <Target className="h-6 w-6 text-[#c8102e]" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#14213d]">Notre mission</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      Promouvoir le bien-être de la famille congolaise par l’éducation, la santé, la
                      solidarité et l’autonomisation économique des femmes et des jeunes.
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl p-[1.5px] shadow-lg" style={{ background: 'var(--luvhes-gradient-gold)' }}>
                <div className="flex gap-4 rounded-2xl bg-white p-6">
                  <div className="shrink-0 rounded-xl bg-amber-50 p-3 h-fit">
                    <Eye className="h-6 w-6 text-[#b98200]" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#14213d]">Notre vision</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      Une RDC où chaque famille vit dans la joie (esengo), la dignité et la paix, où
                      aucun enfant, aucune veuve et aucun vulnérable n’est abandonné.
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl p-[1.5px] shadow-lg" style={{ background: 'var(--luvhes-gradient-navy)' }}>
                <div className="flex gap-4 rounded-2xl bg-white p-6">
                  <div className="shrink-0 rounded-xl bg-blue-50 p-3 h-fit">
                    <Gem className="h-6 w-6 text-[#1e4fa3]" />
                  </div>
                  <div className="w-full">
                    <h3 className="font-extrabold text-[#14213d]">Nos valeurs</h3>
                    <ul className="mt-2 space-y-1.5">
                      {VALEURS.map((v) => (
                        <li key={v.name} className="text-sm leading-relaxed text-slate-600">
                          <span className="font-bold text-[#14213d]">{v.name} :</span> {v.desc}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Objectifs */}
          <div className="mt-16">
            <h2 className="text-center text-2xl sm:text-3xl font-black text-[#14213d]">Nos objectifs</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {OBJECTIFS.map((obj, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5 transition-all hover:border-red-100 hover:shadow-md"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c8102e] text-sm font-black text-white">
                    {i + 1}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{obj}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Philosophie */}
          <div className="mt-16">
            <h2 className="text-center text-2xl sm:text-3xl font-black text-[#14213d]">Notre philosophie</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {PHILOSOPHIE.map((p) => (
                <div key={p.title} className="rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-100 card-lift">
                  <p.icon className="h-8 w-8 text-[#c8102e]" />
                  <h3 className="mt-3 font-extrabold text-[#14213d]">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Zone d'intervention */}
          <div className="mt-16 rounded-3xl p-[1.5px]" style={{ background: 'var(--luvhes-gradient-navy)' }}>
            <div className="rounded-3xl bg-white p-6 sm:p-10">
              <h2 className="text-xl sm:text-2xl font-black text-[#14213d]">Zone géographique d’intervention</h2>
              <p className="mt-3 max-w-3xl leading-relaxed text-slate-700">
                Nos actions sont menées en <strong>République Démocratique du Congo</strong>, au plus
                près des communautés : quartiers et territoires où vivent les familles que nous
                accompagnons. Nos activités se déroulent directement sur le terrain — foires
                communautaires, visites à domicile, salles de formation — et se prolongent par nos
                campagnes de sensibilisation en ligne.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Organigramme + équipe */}
      <section className="bg-slate-50 py-14 sm:py-20" aria-label="Organigramme et équipe">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-2xl sm:text-3xl font-black text-[#14213d]">
            Organigramme & équipe dirigeante
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate-600">
            La structure de l’organisation : la direction, la coordination et les équipes de mise en
            œuvre.
          </p>

          {isLoading ? (
            <div className="mt-10 space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="mx-auto h-20 w-full max-w-md animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : team.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center">
              <p className="font-extrabold text-[#14213d]">Équipe en cours de publication</p>
              <p className="mt-2 text-sm text-slate-500">
                La composition de l’équipe dirigeante sera affichée ici.
              </p>
            </div>
          ) : (
            <div className="mt-10 space-y-10">
              {direction.length > 0 && (
                <div>
                  <p className="mb-4 text-center text-xs font-black uppercase tracking-widest text-slate-400">
                    Direction
                  </p>
                  <div className="mx-auto grid max-w-2xl gap-4">
                    {direction.map((m) => (
                      <MemberCard key={String(m.id)} m={m} big />
                    ))}
                  </div>
                  <div className="mx-auto my-6 h-8 w-px bg-slate-300" aria-hidden="true" />
                </div>
              )}
              {coordination.length > 0 && (
                <div>
                  <p className="mb-4 text-center text-xs font-black uppercase tracking-widest text-slate-400">
                    Coordination
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {coordination.map((m) => (
                      <MemberCard key={String(m.id)} m={m} />
                    ))}
                  </div>
                </div>
              )}
              {equipe.length > 0 && (
                <div>
                  <p className="mb-4 text-center text-xs font-black uppercase tracking-widest text-slate-400">
                    Équipe
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {equipe.map((m) => (
                      <MemberCard key={String(m.id)} m={m} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
