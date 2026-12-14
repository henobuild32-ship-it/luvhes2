'use client'

// ============================================================
// APPLICATION ADMIN : session, coquille (barre latérale + mobile),
// navigation par URL (#/admin/xxx), déconnexion.
// ============================================================
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  LayoutDashboard, FolderKanban, Layers, Activity, Users2, HandHeart, Building2,
  Landmark, Megaphone, Images, CalendarDays, FileText, UserCog, Mail, BarChart3,
  Settings2, LogOut, Globe,
} from 'lucide-react'
import { api, type AdminUser } from '@/lib/client'
import { can, ROLE_LABELS, SECTION_ACCESS } from '@/lib/permissions-ui'
import { navigate } from '@/lib/router'
import { ADMIN_RESOURCES, SECTION_ORDER } from './resource-config'
import ResourceManager from './resource-manager'
import Dashboard from './dashboard'
import UsersManager from './users-manager'
import Reports from './reports'
import Settings from './settings'
import LoginScreen from './login'
import { Button } from '@/components/ui/button'

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  projects: FolderKanban,
  domains: Layers,
  activities: Activity,
  beneficiaries: Users2,
  volunteers: HandHeart,
  partners: Building2,
  donations: Landmark,
  publications: Megaphone,
  gallery: Images,
  events: CalendarDays,
  documents: FileText,
  team: UserCog,
  messages: Mail,
  users: UserCog,
  reports: BarChart3,
  settings: Settings2,
}

const SECTION_LABELS: Record<string, string> = {
  dashboard: 'Tableau de bord',
  users: 'Utilisateurs',
  reports: 'Rapports & documents',
  settings: 'Paramètres',
}

const SITE_SHORT = 'ONGD LUVHES FAMILLE ESENGO'

// Alias d'URL (français) → clé de ressource interne
const URL_ALIAS: Record<string, string> = {
  dashboard: 'dashboard',
  projets: 'projects', projects: 'projects',
  domaines: 'domains', domains: 'domains',
  activites: 'activities', activities: 'activities',
  beneficiaires: 'beneficiaries', beneficiaries: 'beneficiaries',
  benevoles: 'volunteers', volunteers: 'volunteers',
  partenaires: 'partners', partners: 'partners',
  dons: 'donations', donations: 'donations',
  publications: 'publications',
  galerie: 'gallery', gallery: 'gallery',
  evenements: 'events', events: 'events',
  documents: 'documents',
  equipe: 'team', team: 'team',
  messages: 'messages',
  utilisateurs: 'users', users: 'users',
  rapports: 'reports', reports: 'reports',
  parametres: 'settings', settings: 'settings',
}

// Clé interne → segment d'URL français
const URL_SLUG: Record<string, string> = {
  dashboard: '', projects: 'projets', domains: 'domaines', activities: 'activites',
  beneficiaries: 'beneficiaires', volunteers: 'benevoles', partners: 'partenaires',
  donations: 'dons', publications: 'publications', gallery: 'galerie', events: 'evenements',
  documents: 'documents', team: 'equipe', messages: 'messages', users: 'utilisateurs',
  reports: 'rapports', settings: 'parametres',
}

function adminUrl(key: string): string {
  return `/admin${URL_SLUG[key] ? `/${URL_SLUG[key]}` : ''}`
}

function sectionTitle(key: string): string {
  return SECTION_LABELS[key] || ADMIN_RESOURCES[key]?.label || 'Administration'
}

// ---------- Navigation latérale (module-level, stable) ----------
function SideNav({
  sections,
  current,
  onNavigate,
}: {
  sections: string[]
  current: string
  onNavigate?: () => void
}) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Sections d'administration">
      {sections.map((key) => {
        const Icon = ICONS[key] || LayoutDashboard
        const active = current === key
        return (
          <button
            key={key}
            onClick={() => {
              navigate(adminUrl(key))
              onNavigate?.()
            }}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
              active
                ? 'bg-[#c8102e] text-white shadow-md'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {sectionTitle(key)}
          </button>
        )
      })}
    </nav>
  )
}

// ---------- Barre supérieure ----------
function AdminHeader({
  title,
  userName,
  role,
  sections,
  current,
  onExit,
  onLogout,
}: {
  title: string
  userName: string
  role: string
  sections: string[]
  current: string
  onExit: () => void
  onLogout: () => void
}) {
  return (
    <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-[#14213d]">{title}</p>
            <p className="truncate text-xs text-slate-400">
              {userName} · {ROLE_LABELS[role]}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onExit}
            className="rounded-full border-slate-200 text-[#14213d] whitespace-nowrap"
          >
            <Globe className="mr-1.5 h-4 w-4" /> Voir le site
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="rounded-full border-red-200 text-[#c8102e] hover:bg-red-50 whitespace-nowrap"
          >
            <LogOut className="mr-1.5 h-4 w-4" /> Quitter
          </Button>
        </div>
      </div>
      {/* Navigation mobile horizontale */}
      <div className="mt-2 flex gap-1.5 overflow-x-auto nice-scroll pb-1 lg:hidden">
        {sections.map((key) => (
          <button
            key={key}
            onClick={() => navigate(adminUrl(key))}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              current === key
                ? 'bg-[#c8102e] text-white'
                : 'bg-slate-100 text-[#14213d] hover:bg-slate-200'
            }`}
          >
            {sectionTitle(key)}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function AdminApp({ subSection, onExit }: { subSection?: string; onExit: () => void }) {
  const qc = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'me'],
    queryFn: () => api.get<{ user: AdminUser }>('/api/auth/me'),
    retry: false,
  })

  const user = data?.user
  const role = user?.role || null
  const section = (subSection && URL_ALIAS[subSection]) || 'dashboard'

  const allowed = (key: string) => {
    if (key === 'dashboard' || key === 'reports') return true
    const res = SECTION_ACCESS[key]
    return res ? can(role, res) : false
  }

  const logout = async () => {
    await api.post('/api/auth/logout')
    qc.clear()
    onExit()
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-[#c8102e]" />
          <p className="text-sm font-semibold text-slate-500">Chargement de l’espace d’administration…</p>
        </div>
      </div>
    )
  }

  if (isError || !user) {
    return <LoginScreen onLoggedIn={() => refetch()} />
  }

  // Sections accessibles selon le rôle
  const navSections = SECTION_ORDER.filter((k) => k === 'dashboard' || allowed(k))

  const renderSection = () => {
    switch (section) {
      case 'dashboard':
        return <Dashboard />
      case 'users':
        return allowed('users') ? <UsersManager /> : null
      case 'reports':
        return <Reports />
      case 'settings':
        return allowed('settings') ? <Settings /> : null
      default:
        return ADMIN_RESOURCES[section] ? <ResourceManager key={section} resource={section} /> : null
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Barre latérale fixe (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-[#14213d] p-4 lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <img
            src="/images/logo-luvhes.jpg"
            alt="Logo LUVHES"
            className="h-10 w-10 rounded-full object-cover ring-2 ring-amber-400/50"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-white">Administration</p>
            <p className="truncate text-xs text-slate-400">{SITE_SHORT}</p>
          </div>
        </div>
        <div className="mt-4 flex-1 overflow-y-auto nice-scroll">
          <SideNav sections={navSections} current={section} />
        </div>
        <button
          onClick={logout}
          className="mt-3 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-5 w-5" /> Se déconnecter
        </button>
      </aside>

      {/* Contenu */}
      <div className="flex min-h-screen w-full flex-col lg:pl-64">
        <AdminHeader
          title={sectionTitle(section)}
          userName={user.name}
          role={user.role}
          sections={navSections}
          current={section}
          onExit={onExit}
          onLogout={logout}
        />
        <main className="flex-1 px-4 py-6 sm:px-8 anim-fade">{renderSection()}</main>
      </div>
    </div>
  )
}
