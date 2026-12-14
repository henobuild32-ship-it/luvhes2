'use client'

// ============================================================
// Routeur interne (navigation multi-pages via le hachage d'URL)
// → chaque « page » est une route #/xxx partageable et bookmarkable
// ============================================================
import { useCallback, useEffect, useState } from 'react'

export type RouteInfo = {
  path: string // ex. "/projets"
  segments: string[]
}

export function parseHash(): RouteInfo {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const path = raw.startsWith('/') ? raw : `/${raw}`
  return { path, segments: path.split('/').filter(Boolean) }
}

export function navigate(path: string, opts?: { replace?: boolean }) {
  const target = `#${path.startsWith('/') ? path : `/${path}`}`
  if (opts?.replace) {
    window.location.replace(target)
  } else if (window.location.hash !== target) {
    window.location.hash = target
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

export function useRoute(): RouteInfo {
  const [route, setRoute] = useState<RouteInfo>({ path: '/', segments: [] })

  useEffect(() => {
    const update = () => {
      const r = parseHash()
      setRoute(r)
      window.scrollTo({ top: 0 })
    }
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  return route
}

export function useNavigate() {
  return useCallback((path: string) => navigate(path), [])
}

// Titres et descriptions par page (référencement / accessibilité)
export const PAGE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Accueil',
    description:
      'ONGD LUVHES FAMILLE ESENGO — Ensemble pour la famille, l’espoir et le développement en République Démocratique du Congo.',
  },
  '/a-propos': {
    title: 'À propos',
    description:
      'Historique, vision, mission, objectifs, valeurs et équipe dirigeante de l’ONGD LUVHES FAMILLE ESENGO.',
  },
  '/domaines': {
    title: 'Nos domaines d’intervention',
    description:
      'Éducation, santé, agriculture, autonomisation des femmes et des jeunes : nos secteurs d’action en RDC.',
  },
  '/projets': {
    title: 'Nos projets',
    description: 'Découvrez nos projets en préparation, en cours et réalisés pour les familles congolaises.',
  },
  '/activites': {
    title: 'Nos activités',
    description: 'Les actions menées sur le terrain : dates, lieux, personnes concernées et résultats obtenus.',
  },
  '/galerie': {
    title: 'Galerie photos & vidéos',
    description: 'Photos et vidéos de nos actions communautaires en République Démocratique du Congo.',
  },
  '/partenaires': {
    title: 'Nos partenaires',
    description: 'Partenaires institutionnels, techniques et financiers de l’ONGD LUVHES FAMILLE ESENGO.',
  },
  '/benevolat': {
    title: 'Devenir bénévole',
    description: 'Rejoignez notre équipe : inscrivez-vous en ligne et mettez vos compétences au service des familles.',
  },
  '/faire-un-don': {
    title: 'Faire un don',
    description: 'Soutenez nos actions par virement bancaire UBA — chaque contribution est enregistrée avec transparence.',
  },
  '/actualites': {
    title: 'Actualités & publications',
    description: 'Actualités, communiqués, rapports d’activités, annonces, événements et témoignages.',
  },
  '/contact': {
    title: 'Contact',
    description: 'Adresse, téléphones, e-mail et formulaire de contact de l’ONGD LUVHES FAMILLE ESENGO.',
  },
}
