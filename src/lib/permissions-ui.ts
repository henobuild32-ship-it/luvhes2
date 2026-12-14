'use client'

// Version client de la matrice de permissions (lecture seule)
import { RESOURCE_ROLES, ROLE_LABELS, can, type Role } from '@/lib/permissions'

export { ROLE_LABELS, can }
export type { Role }

/** Clé de section admin → ressource de permission correspondante. */
export const SECTION_ACCESS: Record<string, string> = {
  dashboard: '',
  projects: 'projects',
  domains: 'domains',
  activities: 'activities',
  beneficiaries: 'beneficiaries',
  volunteers: 'volunteers',
  partners: 'partners',
  donations: 'donations',
  publications: 'publications',
  gallery: 'gallery',
  events: 'events',
  documents: 'documents',
  team: 'team',
  messages: 'messages',
  users: 'users',
  reports: '', // tous les rôles connectés (exports filtrés côté serveur)
  settings: 'settings',
}

export { RESOURCE_ROLES }
