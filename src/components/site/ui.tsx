'use client'

// ============================================================
// Éléments d'interface réutilisables du site public
// ============================================================
import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'

export function SectionHeading({
  badge,
  title,
  subtitle,
  light = false,
}: {
  badge?: string
  title: string
  subtitle?: string
  light?: boolean
}) {
  return (
    <div className="mx-auto max-w-3xl text-center anim-fade-up">
      {badge && (
        <span
          className={`inline-block rounded-full px-4 py-1.5 text-sm font-bold ring-1 ${
            light
              ? 'bg-white/10 text-amber-300 ring-white/20'
              : 'bg-red-50 text-[#c8102e] ring-red-100'
          }`}
        >
          {badge}
        </span>
      )}
      <h2
        className={`mt-4 text-2xl sm:text-3xl lg:text-4xl font-black leading-tight ${
          light ? 'text-white' : 'text-[#14213d]'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-base sm:text-lg leading-relaxed ${light ? 'text-slate-300' : 'text-slate-600'}`}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

export function PageHero({
  badge,
  title,
  subtitle,
  image,
}: {
  badge?: string
  title: string
  subtitle?: string
  image?: string
}) {
  return (
    <section className="relative overflow-hidden bg-[#0e1830] pt-28 sm:pt-36 pb-14 sm:pb-20">
      {image && (
        <>
          <img
            src={image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'var(--luvhes-gradient-hero)' }}
            aria-hidden="true"
          />
        </>
      )}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-3xl anim-fade-up">
          {badge && (
            <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-amber-300 ring-1 ring-white/20">
              {badge}
            </span>
          )}
          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-300">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#f5b301] via-[#c8102e] to-[#1e4fa3]" />
    </section>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center anim-fade">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        {icon || <Inbox className="h-7 w-7" />}
      </div>
      <p className="mt-4 font-extrabold text-[#14213d]">{title}</p>
      {description && <p className="mt-2 text-sm leading-relaxed text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="h-40 w-full animate-pulse rounded-xl bg-slate-100" />
      <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-slate-100" />
      <div className="mt-2 h-4 w-full animate-pulse rounded bg-slate-100" />
      <div className="mt-1 h-4 w-2/3 animate-pulse rounded bg-slate-100" />
    </div>
  )
}

export function ListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  )
}

/** Badge de statut coloré (projets, dons, candidatures...). */
export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PREPARATION: 'bg-slate-100 text-slate-700 ring-slate-200',
    EN_COURS: 'bg-blue-50 text-[#1e4fa3] ring-blue-200',
    TERMINE: 'bg-green-50 text-green-700 ring-green-200',
    SUSPENDU: 'bg-amber-50 text-amber-700 ring-amber-200',
    EN_ATTENTE: 'bg-amber-50 text-amber-700 ring-amber-200',
    VERIFIE: 'bg-green-50 text-green-700 ring-green-200',
    REJETE: 'bg-red-50 text-[#c8102e] ring-red-200',
    REJETEE: 'bg-red-50 text-[#c8102e] ring-red-200',
    APPROUVEE: 'bg-green-50 text-green-700 ring-green-200',
  }
  const labels: Record<string, string> = {
    PREPARATION: 'En préparation',
    EN_COURS: 'En cours',
    TERMINE: 'Terminé',
    SUSPENDU: 'Suspendu',
    EN_ATTENTE: 'En attente',
    VERIFIE: 'Vérifié',
    REJETE: 'Rejeté',
    REJETEE: 'Rejetée',
    APPROUVEE: 'Approuvée',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${styles[status] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}
    >
      {labels[status] || status}
    </span>
  )
}
