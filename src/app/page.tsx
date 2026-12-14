'use client'

// ============================================================
// ONGD LUVHES FAMILLE ESENGO — Plateforme web
// Routeur interne : chaque page est une route #/xxx (partageable).
// #/admin → espace d'administration sécurisé.
// ============================================================
import { useEffect } from 'react'
import Providers from '@/components/site/providers'
import SiteHeader from '@/components/site/site-header'
import SiteFooter from '@/components/site/site-footer'
import HomePage from '@/components/site/pages/home'
import AProposPage from '@/components/site/pages/a-propos'
import DomainesPage from '@/components/site/pages/domaines'
import ProjetsPage from '@/components/site/pages/projets'
import ActivitesPage from '@/components/site/pages/activites'
import GaleriePage from '@/components/site/pages/galerie'
import PartenairesPage from '@/components/site/pages/partenaires'
import BenevolatPage from '@/components/site/pages/benevolat'
import DonPage from '@/components/site/pages/don'
import ActualitesPage from '@/components/site/pages/actualites'
import ContactPage from '@/components/site/pages/contact'
import AdminApp from '@/components/admin/admin-app'
import { useRoute, PAGE_META, navigate } from '@/lib/router'

export default function App() {
  const route = useRoute()
  const isAdmin = route.segments[0] === 'admin'
  const subSection = isAdmin ? route.segments[1] : undefined

  // Titre + description par page (référencement / historique du navigateur)
  useEffect(() => {
    if (isAdmin) {
      document.title = 'Administration — ONGD LUVHES FAMILLE ESENGO'
      return
    }
    const meta = PAGE_META[route.path] || PAGE_META['/']
    document.title = `${meta.title} — ONGD LUVHES FAMILLE ESENGO`
  }, [route.path, isAdmin])

  return (
    <Providers>
      {isAdmin ? (
        <AdminApp subSection={subSection} onExit={() => navigate('/')} />
      ) : (
        <div className="flex min-h-screen flex-col bg-white">
          <SiteHeader />
          <main className="flex-1" key={route.path}>
            {route.path === '/' && <HomePage />}
            {route.path === '/a-propos' && <AProposPage />}
            {route.path === '/domaines' && <DomainesPage />}
            {route.path === '/projets' && <ProjetsPage />}
            {route.path === '/activites' && <ActivitesPage />}
            {route.path === '/galerie' && <GaleriePage />}
            {route.path === '/partenaires' && <PartenairesPage />}
            {route.path === '/benevolat' && <BenevolatPage />}
            {route.path === '/faire-un-don' && <DonPage />}
            {route.path === '/actualites' && <ActualitesPage />}
            {route.path === '/contact' && <ContactPage />}
            {PAGE_META[route.path] === undefined && (
              <section className="flex min-h-[60vh] items-center justify-center bg-slate-50 pt-24">
                <div className="text-center">
                  <p className="text-6xl font-black text-[#c8102e]">404</p>
                  <p className="mt-3 font-bold text-[#14213d]">Page introuvable</p>
                  <button
                    onClick={() => navigate('/')}
                    className="mt-5 rounded-full bg-[#c8102e] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#a50d26]"
                  >
                    Retour à l’accueil
                  </button>
                </div>
              </section>
            )}
          </main>
          <SiteFooter />
        </div>
      )}
    </Providers>
  )
}
