'use client'

// ============================================================
// RAPPORTS & DOCUMENTS : rapports imprimables (PDF via impression),
// exportations CSV, sauvegarde et restauration de la base.
// ============================================================
import { useMemo, useRef, useState } from 'react'
import {
  Printer, FileSpreadsheet, DatabaseBackup, Upload, Download, Loader2, FileText,
  FolderKanban, Activity, Users2, HandHeart, Landmark,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/client'
import { useToast } from '@/hooks/use-toast'
import { SITE } from '@/lib/site'

type AdminStats = {
  totals: Record<string, number>
  projectsByStatus: Record<string, number>
  verifiedByCurrency: Record<string, number>
  beneficiariesByCategory: Record<string, number>
  volunteersByStatus: Record<string, number>
  donationsByStatus?: Record<string, number>
}

const REPORTS = [
  { value: 'projets', label: 'Rapport des projets', icon: FolderKanban },
  { value: 'activites', label: 'Rapport des activités', icon: Activity },
  { value: 'beneficiaires', label: 'Rapport des bénéficiaires', icon: Users2 },
  { value: 'benevoles', label: 'Rapport des bénévoles', icon: HandHeart },
  { value: 'contributions', label: 'Rapport des contributions', icon: Landmark },
]

const EXPORTS = [
  ['projets', 'Projets'],
  ['activites', 'Activités'],
  ['beneficiaires', 'Bénéficiaires'],
  ['benevoles', 'Bénévoles'],
  ['dons', 'Dons'],
  ['partenaires', 'Partenaires'],
  ['publications', 'Publications'],
  ['galerie', 'Galerie'],
  ['messages', 'Messages'],
] as const

export default function Reports() {
  const { toast } = useToast()
  const [report, setReport] = useState('projets')
  const [restoring, setRestoring] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)

  const { data } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.get<{ stats: AdminStats }>('/api/admin/stats'),
  })
  const s = data?.stats

  const summary = useMemo(() => {
    if (!s) return null
    switch (report) {
      case 'projets':
        return {
          title: 'Rapport des projets',
          lines: [
            ['Projets enregistrés', s.totals.projects ?? 0],
            ['Projets en cours', s.totals.projectsInProgress ?? 0],
            ['Projets terminés', s.totals.projectsCompleted ?? 0],
            ['Budget moyen (si renseigné)', '—'],
          ] as [string, string | number][],
          breakdown: Object.entries(s.projectsByStatus).map(([k, v]) => [label(k), v] as [string, number]),
        }
      case 'activites':
        return {
          title: 'Rapport des activités',
          lines: [['Activités réalisées', s.totals.activities ?? 0]] as [string, string | number][],
          breakdown: [],
        }
      case 'beneficiaires':
        return {
          title: 'Rapport des bénéficiaires',
          lines: [['Bénéficiaires enregistrés', s.totals.beneficiaries ?? 0]] as [string, string | number][],
          breakdown: Object.entries(s.beneficiariesByCategory).map(([k, v]) => [k, v] as [string, number]),
        }
      case 'benevoles':
        return {
          title: 'Rapport des bénévoles',
          lines: [
            ['Candidatures reçues', s.totals.volunteers ?? 0],
            ['En attente', s.volunteersByStatus.EN_ATTENTE ?? 0],
            ['Approuvées', s.volunteersByStatus.APPROUVEE ?? 0],
            ['Rejetées', s.volunteersByStatus.REJETEE ?? 0],
          ] as [string, string | number][],
          breakdown: [],
        }
      case 'contributions':
        return {
          title: 'Rapport des contributions',
          lines: [['Contributions enregistrées', (s.donationsByStatus ? Object.values(s.donationsByStatus).reduce((a, b) => a + b, 0) : 0)]] as [string, string | number][],
          breakdown: [],
        }
      default:
        return null
    }
  }, [report, s])

  if (summary && report === 'contributions' && s) {
    // Compléter avec le détail des statuts et les totaux vérifiés par devise
    summary.lines = [
      ...summary.lines,
      ['En attente de vérification', s.donationsByStatus?.EN_ATTENTE ?? 0],
      ['Vérifiées', s.donationsByStatus?.VERIFIE ?? 0],
      ['Rejetées', s.donationsByStatus?.REJETE ?? 0],
      ...Object.entries(s.verifiedByCurrency || {}).map(
        ([k, v]) => [`Total vérifié (${k})`, `${Number(v).toLocaleString('fr-FR')} ${k}`] as [string, string | number],
      ),
    ]
  }

  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  const download = (path: string, fallbackName: string) => {
    const a = document.createElement('a')
    a.href = path
    a.download = fallbackName
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const exportCsv = (type: string) => {
    download(`/api/admin/export?type=${type}`, `luvhes-${type}-${new Date().toISOString().slice(0, 10)}.csv`)
    toast({ title: 'Export lancé', description: `Le fichier ${type}.csv sera téléchargé (compatible Excel).` })
  }

  const onRestore = async (file: File) => {
    setRestoring(true)
    try {
      const text = await file.text()
      const json = JSON.parse(text) as Record<string, unknown>
      const res = await api.post('/api/admin/backup', json)
      if (!res.ok) throw new Error(res.error || 'Restauration impossible.')
      toast({ title: 'Restauration réussie', description: 'Les données ont été restaurées depuis la sauvegarde.' })
      setTimeout(() => window.location.reload(), 1200)
    } catch (err) {
      toast({
        title: 'Restauration impossible',
        description: err instanceof Error ? err.message : 'Fichier invalide.',
        variant: 'destructive',
      })
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div>
      {/* Barre d'outils (masquée à l'impression) */}
      <div className="no-print">
        <h2 className="text-xl font-black text-[#14213d]">Rapports & documents</h2>
        <p className="text-sm text-slate-500">
          Rapports professionnels imprimables (PDF), exportations Excel/CSV, sauvegarde de la base.
        </p>

        <div className="mt-5 grid gap-6 lg:grid-cols-3">
          {/* Sélection du rapport */}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 lg:col-span-1">
            <p className="text-sm font-black text-[#14213d]">1. Choisir un rapport</p>
            <Select value={report} onValueChange={setReport}>
              <SelectTrigger className="mt-3 bg-white" aria-label="Type de rapport">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPORTS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={() => window.print()}
              className="mt-3 w-full rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white"
            >
              <Printer className="mr-2 h-4 w-4" /> Imprimer / Exporter en PDF
            </Button>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF ».
            </p>
          </div>

          {/* Exports CSV */}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
            <p className="text-sm font-black text-[#14213d]">2. Exporter en Excel / CSV</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {EXPORTS.map(([value, label]) => (
                <Button
                  key={value}
                  size="sm"
                  variant="outline"
                  onClick={() => exportCsv(value)}
                  className="rounded-full border-slate-200 text-[#14213d]"
                >
                  <FileSpreadsheet className="mr-1.5 h-3.5 w-3.5 text-green-600" />
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {/* Sauvegarde / restauration */}
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
            <p className="text-sm font-black text-[#14213d]">3. Sauvegarde & restauration</p>
            <Button
              onClick={() => download('/api/admin/backup', `luvhes-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`)}
              className="mt-3 w-full rounded-full bg-[#14213d] hover:bg-[#0e1830] text-white"
            >
              <DatabaseBackup className="mr-2 h-4 w-4" /> Télécharger la sauvegarde
            </Button>
            <label
              className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#14213d] hover:bg-slate-50"
            >
              {restoring ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Restauration…
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 text-[#c8102e]" /> Restaurer une sauvegarde
                </>
              )}
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) onRestore(f)
                  e.target.value = ''
                }}
              />
            </label>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              La restauration remplace toutes les données actuelles par celles du fichier de sauvegarde.
            </p>
          </div>
        </div>
      </div>

      {/* Aperçu du rapport imprimable */}
      <div ref={printRef} className="print-page mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        {/* En-tête du rapport */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#c8102e] pb-5">
          <div className="flex items-center gap-3">
            <img src="/images/logo-luvhes.jpg" alt="Logo LUVHES" className="h-14 w-14 rounded-full object-cover" />
            <div>
              <p className="font-black text-[#14213d]">{SITE.name}</p>
              <p className="text-xs text-slate-500">{SITE.tagline}</p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p className="font-bold text-[#14213d]">{today}</p>
            <p>{SITE.country}</p>
            <p>{SITE.email}</p>
          </div>
        </div>

        <h3 className="mt-6 text-center text-xl font-black text-[#14213d]">
          {REPORTS.find((r) => r.value === report)?.label}
        </h3>

        {summary && (
          <div className="mt-6 space-y-6">
            <table className="w-full text-sm">
              <tbody>
                {summary.lines.map(([label, value]) => (
                  <tr key={label} className="border-b border-slate-100">
                    <td className="py-2.5 font-semibold text-slate-600">{label}</td>
                    <td className="py-2.5 text-right text-lg font-black text-[#c8102e]">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {summary.breakdown.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-black text-[#14213d]">Détail par catégorie</p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-left">
                      <th className="rounded-l-lg px-3 py-2 font-black text-[#14213d]">Catégorie</th>
                      <th className="rounded-r-lg px-3 py-2 text-right font-black text-[#14213d]">Nombre</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.breakdown.map(([k, v]) => (
                      <tr key={k} className="border-b border-slate-100">
                        <td className="px-3 py-2 text-slate-600">{k}</td>
                        <td className="px-3 py-2 text-right font-bold">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="mt-10 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-400">
          <p className="flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> Document généré automatiquement par la plateforme {SITE.shortName}
          </p>
          <p className="flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> {SITE.name} — {SITE.year}
          </p>
        </div>
      </div>
    </div>
  )
}

function label(k: string): string {
  return (
    {
      PREPARATION: 'En préparation',
      EN_COURS: 'En cours',
      TERMINE: 'Terminé',
      SUSPENDU: 'Suspendu',
    }[k] || k
  )
}
