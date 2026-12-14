// ============================================================
// Rôles et permissions de la plateforme
// ============================================================

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  FINANCE_MANAGER: 'FINANCE_MANAGER',
  EDITOR: 'EDITOR',
} as const

export type Role = keyof typeof ROLES

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super administrateur',
  ADMIN: 'Administrateur',
  PROJECT_MANAGER: 'Responsable de projet',
  FINANCE_MANAGER: 'Responsable financier',
  EDITOR: 'Éditeur de contenu',
}

// Ressources protégées et rôles autorisés (lecture + écriture).
// Les exports/rappports suivent les mêmes droits que la ressource.
export const RESOURCE_ROLES: Record<string, string[]> = {
  users: ['SUPER_ADMIN'],
  backup: ['SUPER_ADMIN'],
  settings: ['SUPER_ADMIN', 'ADMIN'],
  facebook: ['SUPER_ADMIN', 'ADMIN'],
  team: ['SUPER_ADMIN', 'ADMIN'],
  domains: ['SUPER_ADMIN', 'ADMIN'],
  projects: ['SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER'],
  activities: ['SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER'],
  beneficiaries: ['SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER'],
  volunteers: ['SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER'],
  donations: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'],
  gallery: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
  partners: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
  publications: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
  events: ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'PROJECT_MANAGER'],
  documents: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
  messages: ['SUPER_ADMIN', 'ADMIN'],
}

export function can(role: string | undefined | null, resource: string): boolean {
  if (!role) return false
  const allowed = RESOURCE_ROLES[resource]
  if (!allowed) return false
  return allowed.includes(role)
}

/** Sections du tableau de bord visibles selon le rôle. */
export function visibleSections(role: string | null | undefined): string[] {
  return Object.keys(RESOURCE_ROLES).filter((r) => can(role, r))
}
