'use client'

// ============================================================
// TABLEAU DE BORD : statistiques réelles + graphiques dynamiques
// ============================================================
import { useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import {
  FolderKanban, Activity, Users2, HeartHandshake, HandHeart, Building2,
  Mail, Megaphone, Images, CalendarDays, FileText, UserCog, Layers,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/client'

type AdminStats = {
  totals: Record<string, number>
  projectsByStatus: Record<string, number>
  projectsByCategory: Record<string, number>
  volunteersByStatus: Record<string, number>
  donationsByStatus: Record<string, number>
  verifiedByCurrency: Record<string, number>
  donationsByMonth: { month: string; usd: number; cdf: number; eur: number }[]
  volunteersByMonth: { month: string; count: number }[]
  beneficiariesByCategory: Record<string, number>
}

const COLORS = ['#c8102e', '#1e4fa3', '#f5b301', '#0f766e', '#9333ea', '#c2410c', '#16a34a']

const STATUS_FR: Record<string, string> = {
  PREPARATION: 'En préparation', EN_COURS: 'En cours', TERMINE: 'Terminé', SUSPENDU: 'Suspendu',
  EN_ATTENTE: 'En attente', APPROUVEE: 'Approuvée', REJETEE: 'Rejetée',
  VERIFIE: 'Vérifié', REJETE: 'Rejeté',
}

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.get<{ stats: AdminStats }>('/api/admin/stats'),
    refetchInterval: 60_000,
  })

  const s = data?.stats

  const cards = useMemo(
    () => [
      { key: 'projects', label: 'Projets', icon: FolderKanban, color: 'text-[#1e4fa3]', bg: 'bg-blue-50' },
      { key: 'projectsInProgress', label: 'Projets en cours', icon: Activity, color: 'text-[#c8102e]', bg: 'bg-red-50' },
      { key: 'projectsCompleted', label: 'Projets terminés', icon: FolderKanban, color: 'text-green-600', bg: 'bg-green-50' },
      { key: 'beneficiaries', label: 'Bénéficiaires', icon: Users2, color: 'text-[#b98200]', bg: 'bg-amber-50' },
      { key: 'volunteers', label: 'Bénévoles', icon: HandHeart, color: 'text-[#0f766e]', bg: 'bg-teal-50' },
      { key: 'partners', label: 'Partenaires', icon: Building2, color: 'text-[#1e4fa3]', bg: 'bg-blue-50' },
      { key: 'activities', label: 'Activités', icon: CalendarDays, color: 'text-[#c8102e]', bg: 'bg-red-50' },
      { key: 'messages', label: 'Messages reçus', icon: Mail, color: 'text-[#1e4fa3]', bg: 'bg-blue-50' },
      { key: 'publications', label: 'Publications', icon: Megaphone, color: 'text-[#9333ea]', bg: 'bg-purple-50' },
      { key: 'gallery', label: 'Médias galerie', icon: Images, color: 'text-[#b98200]', bg: 'bg-amber-50' },
      { key: 'events', label: 'Événements', icon: CalendarDays, color: 'text-[#0f766e]', bg: 'bg-teal-50' },
      { key: 'documents', label: 'Documents', icon: FileText, color: 'text-slate-500', bg: 'bg-slate-100' },
      { key: 'users', label: 'Utilisateurs', icon: UserCog, color: 'text-[#14213d]', bg: 'bg-slate-100' },
      { key: 'domains', label: 'Domaines', icon: Layers, color: 'text-[#c2410c]', bg: 'bg-orange-50' },
    ],
    [],
  )

  const pieData = (obj: Record<string, number>, fr = true) =>
    Object.entries(obj)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => ({ name: fr ? STATUS_FR[k] || k : k, value: v }))

  if (isLoading || !s) {
    return (
      <div>
        <h2 className="text-xl font-black text-[#14213d]">Tableau de bord</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    )
  }

  const totalVerified = s.verifiedByCurrency || {}

  return (
    <div>
      <h2 className="text-xl font-black text-[#14213d]">Vue générale</h2>
      <p className="text-sm text-slate-500">Statistiques calculées en direct depuis la base de données.</p>

      {/* Cartes de statistiques */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.key} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 card-lift">
            <div className={`rounded-xl ${c.bg} p-3`}>
              <c.icon className={`h-6 w-6 ${c.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-black text-[#14213d]">{s.totals[c.key] ?? 0}</p>
              <p className="truncate text-xs font-semibold text-slate-500">{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Contributions vérifiées */}
      <div className="mt-6 rounded-2xl p-[1.5px]" style={{ background: 'var(--luvhes-gradient-red)' }}>
        <div className="rounded-2xl bg-white p-5">
          <p className="text-sm font-black text-[#14213d]">Total des contributions vérifiées</p>
          <div className="mt-3 flex flex-wrap gap-4">
            {Object.keys(totalVerified).length === 0 ? (
              <p className="text-sm text-slate-500">Aucune contribution vérifiée pour le moment.</p>
            ) : (
              Object.entries(totalVerified).map(([cur, amount]) => (
                <div key={cur} className="rounded-xl bg-slate-50 px-4 py-2 ring-1 ring-slate-100">
                  <p className="text-xl font-black text-[#c8102e]">
                    {Number(amount).toLocaleString('fr-FR')} {cur}
                  </p>
                  <p className="text-xs font-semibold text-slate-400">{cur}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Dons par mois */}
        <ChartCard title="Contributions vérifiées par mois (USD)">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={s.donationsByMonth} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => `${v} USD`} />
              <Line type="monotone" dataKey="usd" name="USD" stroke="#c8102e" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Bénévoles par mois */}
        <ChartCard title="Candidatures bénévoles par mois">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={s.volunteersByMonth} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="Candidatures" fill="#1e4fa3" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Projets par statut */}
        <ChartCard title="Projets par statut">
          {pieData(s.projectsByStatus).length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">Aucun projet enregistré.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData(s.projectsByStatus)} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {pieData(s.projectsByStatus).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Bénéficiaires par catégorie */}
        <ChartCard title="Bénéficiaires par catégorie d’assistance">
          {Object.keys(s.beneficiariesByCategory).length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-400">Aucun bénéficiaire enregistré.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={Object.entries(s.beneficiariesByCategory).map(([k, v]) => ({ name: k, count: v }))}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 30, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Bénéficiaires" fill="#f5b301" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </div>
  )
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <p className="mb-3 text-sm font-black text-[#14213d]">{title}</p>
      {children}
    </div>
  )
}
