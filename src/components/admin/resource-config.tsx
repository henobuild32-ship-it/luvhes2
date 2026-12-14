'use client'

// ============================================================
// Configuration déclarative des ressources gérées dans l'admin
// (colonnes du tableau + champs du formulaire)
// ============================================================

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'datetime'
  | 'select'
  | 'boolean'
  | 'media' // tableau d'images / fichiers (JSON)
  | 'url'

export type FieldDef = {
  name: string
  label: string
  type: FieldType
  required?: boolean
  options?: { value: string; label: string }[]
  placeholder?: string
  rows?: number
  full?: boolean // occupe toute la largeur
  help?: string
}

export type ColumnDef = {
  key: string
  label: string
  type?: 'text' | 'status' | 'date' | 'datetime' | 'money' | 'media' | 'boolean' | 'number'
}

export type ResourceConfig = {
  key: string // clé API
  label: string
  singular: string
  titleKey: string
  columns: ColumnDef[]
  fields: FieldDef[]
  searchPlaceholder: string
  readOnly?: boolean // liste + consultation + suppression seulement (messages)
  statusKey?: string // colonne de statut modifiable inline
}

const STATUS_OPTS = (opts: [string, string][]) => opts.map(([value, label]) => ({ value, label }))

export const ADMIN_RESOURCES: Record<string, ResourceConfig> = {
  projects: {
    key: 'projects',
    label: 'Projets',
    singular: 'projet',
    titleKey: 'title',
    statusKey: 'status',
    searchPlaceholder: 'Rechercher un projet…',
    columns: [
      { key: 'title', label: 'Titre' },
      { key: 'category', label: 'Catégorie' },
      { key: 'location', label: 'Localisation' },
      { key: 'status', label: 'Statut', type: 'status' },
      { key: 'progress', label: 'Avanc. %', type: 'number' },
      { key: 'budget', label: 'Budget', type: 'money' },
    ],
    fields: [
      { name: 'title', label: 'Titre du projet', type: 'text', required: true, full: true },
      { name: 'category', label: 'Catégorie / domaine', type: 'text' },
      { name: 'location', label: 'Localisation', type: 'text' },
      {
        name: 'status',
        label: 'Statut',
        type: 'select',
        options: STATUS_OPTS([
          ['PREPARATION', 'En préparation'],
          ['EN_COURS', 'En cours'],
          ['TERMINE', 'Terminé'],
          ['SUSPENDU', 'Suspendu'],
        ]),
      },
      { name: 'progress', label: 'Avancement (%)', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', required: true, rows: 5, full: true },
      { name: 'objectives', label: 'Objectifs', type: 'textarea', rows: 4, full: true },
      { name: 'startDate', label: 'Date de lancement', type: 'date' },
      { name: 'endDate', label: 'Date de clôture prévue', type: 'date' },
      { name: 'budget', label: 'Budget prévisionnel', type: 'number' },
      { name: 'partners', label: 'Partenaires', type: 'text' },
      { name: 'images', label: 'Photographies du projet', type: 'media', full: true },
      { name: 'published', label: 'Publié sur le site', type: 'boolean' },
    ],
  },
  domains: {
    key: 'domains',
    label: 'Domaines',
    singular: 'domaine d’intervention',
    titleKey: 'title',
    searchPlaceholder: 'Rechercher un domaine…',
    columns: [
      { key: 'title', label: 'Titre' },
      { key: 'icon', label: 'Icône' },
      { key: 'color', label: 'Couleur' },
      { key: 'order', label: 'Ordre', type: 'number' },
      { key: 'published', label: 'Publié', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, full: true },
      { name: 'description', label: 'Description', type: 'textarea', required: true, rows: 4, full: true },
      {
        name: 'icon',
        label: 'Icône (lucide)',
        type: 'select',
        options: STATUS_OPTS([
          ['GraduationCap', 'GraduationCap — éducation'],
          ['HeartPulse', 'HeartPulse — santé'],
          ['Utensils', 'Utensils — alimentation'],
          ['Sparkles', 'Sparkles — autonomisation'],
          ['HandHeart', 'HandHeart — solidarité'],
          ['Users2', 'Users2 — famille'],
          ['Leaf', 'Leaf — environnement'],
          ['Scale', 'Scale — droits humains'],
          ['HeartHandshake', 'HeartHandshake — général'],
        ]),
      },
      { name: 'color', label: 'Couleur (hex)', type: 'text', placeholder: '#c8102e' },
      { name: 'order', label: 'Ordre d’affichage', type: 'number' },
      { name: 'published', label: 'Publié', type: 'boolean' },
    ],
  },
  activities: {
    key: 'activities',
    label: 'Activités',
    singular: 'activité',
    titleKey: 'title',
    searchPlaceholder: 'Rechercher une activité…',
    columns: [
      { key: 'title', label: 'Titre' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'location', label: 'Lieu' },
      { key: 'published', label: 'Publié', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, full: true },
      { name: 'date', label: 'Date de l’activité', type: 'datetime', required: true },
      { name: 'location', label: 'Lieu', type: 'text' },
      { name: 'summary', label: 'Résumé', type: 'textarea', required: true, rows: 4, full: true },
      { name: 'people', label: 'Personnes concernées', type: 'textarea', rows: 2, full: true },
      { name: 'results', label: 'Résultats obtenus', type: 'textarea', rows: 2, full: true },
      { name: 'images', label: 'Photographies', type: 'media', full: true },
      { name: 'published', label: 'Publié sur le site', type: 'boolean' },
    ],
  },
  beneficiaries: {
    key: 'beneficiaries',
    label: 'Bénéficiaires',
    singular: 'bénéficiaire',
    titleKey: 'fullName',
    searchPlaceholder: 'Rechercher un bénéficiaire…',
    columns: [
      { key: 'fullName', label: 'Nom complet' },
      { key: 'sex', label: 'Sexe' },
      { key: 'category', label: 'Catégorie d’assistance' },
      { key: 'location', label: 'Localisation' },
      { key: 'registeredAt', label: 'Inscrit le', type: 'date' },
    ],
    fields: [
      { name: 'fullName', label: 'Nom complet', type: 'text', required: true, full: true },
      {
        name: 'sex',
        label: 'Sexe',
        type: 'select',
        options: STATUS_OPTS([
          ['F', 'Féminin'],
          ['M', 'Masculin'],
        ]),
      },
      { name: 'birthDate', label: 'Date de naissance', type: 'date' },
      { name: 'phone', label: 'Téléphone', type: 'text' },
      { name: 'address', label: 'Adresse', type: 'text' },
      { name: 'location', label: 'Localisation', type: 'text' },
      { name: 'category', label: 'Catégorie d’assistance', type: 'text', required: true, help: 'Ex. : orphelin, veuve, personne âgée, handicap…' },
      { name: 'registeredAt', label: 'Date d’inscription', type: 'date' },
      { name: 'notes', label: 'Observations', type: 'textarea', rows: 3, full: true },
    ],
  },
  volunteers: {
    key: 'volunteers',
    label: 'Bénévoles',
    singular: 'candidature',
    titleKey: 'firstName',
    statusKey: 'status',
    searchPlaceholder: 'Rechercher une candidature…',
    columns: [
      { key: 'lastName', label: 'Nom' },
      { key: 'firstName', label: 'Prénom' },
      { key: 'phone', label: 'Téléphone' },
      { key: 'desiredDomain', label: 'Domaine souhaité' },
      { key: 'status', label: 'Statut', type: 'status' },
      { key: 'createdAt', label: 'Reçue le', type: 'date' },
    ],
    fields: [
      { name: 'lastName', label: 'Nom', type: 'text', required: true },
      { name: 'postName', label: 'Postnom', type: 'text' },
      { name: 'firstName', label: 'Prénom', type: 'text', required: true },
      {
        name: 'sex',
        label: 'Sexe',
        type: 'select',
        options: STATUS_OPTS([
          ['F', 'Féminin'],
          ['M', 'Masculin'],
        ]),
      },
      { name: 'birthDate', label: 'Date de naissance', type: 'date' },
      { name: 'phone', label: 'Téléphone', type: 'text', required: true },
      { name: 'email', label: 'Adresse électronique', type: 'text' },
      { name: 'address', label: 'Adresse', type: 'text' },
      { name: 'profession', label: 'Profession', type: 'text' },
      { name: 'skills', label: 'Compétences', type: 'textarea', rows: 2, full: true },
      { name: 'desiredDomain', label: 'Domaine souhaité', type: 'text' },
      { name: 'availability', label: 'Disponibilité', type: 'text' },
      { name: 'message', label: 'Message', type: 'textarea', rows: 3, full: true },
      {
        name: 'status',
        label: 'Statut de la candidature',
        type: 'select',
        options: STATUS_OPTS([
          ['EN_ATTENTE', 'En attente'],
          ['APPROUVEE', 'Approuvée'],
          ['REJETEE', 'Rejetée'],
        ]),
      },
    ],
  },
  partners: {
    key: 'partners',
    label: 'Partenaires',
    singular: 'partenaire',
    titleKey: 'name',
    searchPlaceholder: 'Rechercher un partenaire…',
    columns: [
      { key: 'name', label: 'Nom' },
      { key: 'type', label: 'Type' },
      { key: 'website', label: 'Site web' },
      { key: 'published', label: 'Publié', type: 'boolean' },
    ],
    fields: [
      { name: 'name', label: 'Nom du partenaire', type: 'text', required: true, full: true },
      {
        name: 'type',
        label: 'Type de partenariat',
        type: 'select',
        options: STATUS_OPTS([
          ['INSTITUTIONNEL', 'Institutionnel'],
          ['TECHNIQUE', 'Technique'],
          ['FINANCIER', 'Financier'],
        ]),
      },
      { name: 'website', label: 'Site internet', type: 'url' },
      { name: 'description', label: 'Courte présentation', type: 'textarea', rows: 3, full: true },
      { name: 'logo', label: 'Logo', type: 'media', full: true, help: 'Une seule image (logo du partenaire).' },
      { name: 'order', label: 'Ordre d’affichage', type: 'number' },
      { name: 'published', label: 'Publié', type: 'boolean' },
    ],
  },
  donations: {
    key: 'donations',
    label: 'Dons',
    singular: 'contribution',
    titleKey: 'donorName',
    statusKey: 'status',
    searchPlaceholder: 'Rechercher un donateur…',
    columns: [
      { key: 'donorName', label: 'Donateur' },
      { key: 'amount', label: 'Montant', type: 'money' },
      { key: 'currency', label: 'Devise' },
      { key: 'method', label: 'Méthode' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'status', label: 'Statut', type: 'status' },
    ],
    fields: [
      { name: 'donorName', label: 'Donateur / donatrice', type: 'text', required: true, full: true },
      { name: 'donorContact', label: 'Contact', type: 'text' },
      { name: 'amount', label: 'Montant', type: 'number', required: true },
      {
        name: 'currency',
        label: 'Devise',
        type: 'select',
        options: STATUS_OPTS([
          ['USD', 'USD'],
          ['CDF', 'CDF'],
          ['EUR', 'EUR'],
        ]),
      },
      {
        name: 'method',
        label: 'Méthode',
        type: 'select',
        options: STATUS_OPTS([
          ['MPESA', 'M-Pesa (Vodacom)'],
          ['AIRTEL', 'Airtel Money'],
          ['ORANGE', 'Orange Money'],
          ['VIREMENT', 'Virement (UBA)'],
          ['ESPECES', 'Espèces'],
          ['MOBILE', 'Mobile money (autre)'],
          ['AUTRE', 'Autre'],
        ]),
      },
      { name: 'date', label: 'Date', type: 'datetime' },
      {
        name: 'status',
        label: 'Statut de vérification',
        type: 'select',
        options: STATUS_OPTS([
          ['EN_ATTENTE', 'En attente'],
          ['VERIFIE', 'Vérifié'],
          ['REJETE', 'Rejeté'],
        ]),
      },
      { name: 'note', label: 'Note', type: 'textarea', rows: 2, full: true },
    ],
  },
  publications: {
    key: 'publications',
    label: 'Publications',
    singular: 'publication',
    titleKey: 'title',
    searchPlaceholder: 'Rechercher une publication…',
    columns: [
      { key: 'title', label: 'Titre' },
      { key: 'type', label: 'Type' },
      { key: 'createdAt', label: 'Créée le', type: 'date' },
      { key: 'published', label: 'Publié', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, full: true },
      {
        name: 'type',
        label: 'Type',
        type: 'select',
        options: STATUS_OPTS([
          ['ACTUALITE', 'Actualité'],
          ['COMMUNIQUE', 'Communiqué'],
          ['RAPPORT', 'Rapport d’activités'],
          ['ANNONCE', 'Annonce'],
          ['EVENEMENT', 'Événement'],
          ['TEMOIGNAGE', 'Témoignage'],
        ]),
      },
      { name: 'excerpt', label: 'Résumé (extrait)', type: 'textarea', rows: 2, full: true },
      { name: 'content', label: 'Contenu', type: 'textarea', required: true, rows: 8, full: true },
      { name: 'images', label: 'Photographies', type: 'media', full: true },
      { name: 'documents', label: 'Documents téléchargeables', type: 'media', full: true, help: 'PDF, Word ou Excel (10 Mo max).' },
      { name: 'published', label: 'Publié', type: 'boolean' },
    ],
  },
  gallery: {
    key: 'gallery',
    label: 'Galerie',
    singular: 'média',
    titleKey: 'title',
    searchPlaceholder: 'Rechercher un média…',
    columns: [
      { key: 'title', label: 'Titre' },
      { key: 'album', label: 'Album' },
      { key: 'mediaType', label: 'Type' },
      { key: 'order', label: 'Ordre', type: 'number' },
      { key: 'published', label: 'Publié', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, full: true },
      {
        name: 'mediaType',
        label: 'Type de média',
        type: 'select',
        options: STATUS_OPTS([
          ['IMAGE', 'Image'],
          ['VIDEO', 'Vidéo'],
        ]),
      },
      { name: 'album', label: 'Album / événement', type: 'text', placeholder: 'Ex. : Terrain, Foire 2025…' },
      { name: 'caption', label: 'Légende', type: 'textarea', rows: 2, full: true },
      { name: 'url', label: 'Fichier (image ou vidéo)', type: 'media', full: true, required: true, help: 'Téléversez un fichier ou collez une URL.' },
      { name: 'order', label: 'Ordre d’affichage', type: 'number' },
      { name: 'published', label: 'Publié', type: 'boolean' },
    ],
  },
  events: {
    key: 'events',
    label: 'Événements',
    singular: 'événement',
    titleKey: 'title',
    searchPlaceholder: 'Rechercher un événement…',
    columns: [
      { key: 'title', label: 'Titre' },
      { key: 'startDate', label: 'Début', type: 'date' },
      { key: 'location', label: 'Lieu' },
      { key: 'published', label: 'Publié', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, full: true },
      { name: 'startDate', label: 'Date de début', type: 'datetime', required: true },
      { name: 'endDate', label: 'Date de fin', type: 'datetime' },
      { name: 'location', label: 'Lieu', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 4, full: true },
      { name: 'published', label: 'Publié', type: 'boolean' },
    ],
  },
  documents: {
    key: 'documents',
    label: 'Documents',
    singular: 'document',
    titleKey: 'title',
    searchPlaceholder: 'Rechercher un document…',
    columns: [
      { key: 'title', label: 'Titre' },
      { key: 'category', label: 'Catégorie' },
      { key: 'downloads', label: 'Téléch.', type: 'number' },
      { key: 'published', label: 'Publié', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, full: true },
      { name: 'category', label: 'Catégorie', type: 'text', placeholder: 'Ex. : rapport, statuts…' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 2, full: true },
      { name: 'file', label: 'Fichier', type: 'media', full: true, required: true },
      { name: 'published', label: 'Publié', type: 'boolean' },
    ],
  },
  team: {
    key: 'team',
    label: 'Équipe',
    singular: 'membre',
    titleKey: 'name',
    searchPlaceholder: 'Rechercher un membre…',
    columns: [
      { key: 'name', label: 'Nom' },
      { key: 'role', label: 'Fonction' },
      { key: 'level', label: 'Niveau', type: 'number' },
      { key: 'published', label: 'Publié', type: 'boolean' },
    ],
    fields: [
      { name: 'name', label: 'Nom complet', type: 'text', required: true, full: true },
      { name: 'role', label: 'Fonction', type: 'text', required: true },
      {
        name: 'level',
        label: 'Niveau hiérarchique',
        type: 'select',
        options: STATUS_OPTS([
          ['1', '1 — Direction'],
          ['2', '2 — Coordination'],
          ['3', '3 — Équipe'],
        ]),
      },
      { name: 'order', label: 'Ordre d’affichage', type: 'number' },
      { name: 'bio', label: 'Biographie courte', type: 'textarea', rows: 2, full: true },
      { name: 'photo', label: 'Photo', type: 'media', full: true, help: 'Une seule photo (portrait).' },
      { name: 'published', label: 'Publié', type: 'boolean' },
    ],
  },
  messages: {
    key: 'messages',
    label: 'Messages',
    singular: 'message',
    titleKey: 'name',
    searchPlaceholder: 'Rechercher un message…',
    readOnly: true,
    columns: [
      { key: 'name', label: 'Expéditeur' },
      { key: 'email', label: 'E-mail' },
      { key: 'phone', label: 'Téléphone' },
      { key: 'subject', label: 'Sujet' },
      { key: 'read', label: 'Lu', type: 'boolean' },
      { key: 'createdAt', label: 'Reçu le', type: 'datetime' },
    ],
    fields: [],
  },
}

export const SECTION_ORDER = [
  'dashboard',
  'projects',
  'domains',
  'activities',
  'beneficiaries',
  'volunteers',
  'partners',
  'donations',
  'publications',
  'gallery',
  'events',
  'documents',
  'team',
  'messages',
  'users',
  'reports',
  'settings',
] as const
