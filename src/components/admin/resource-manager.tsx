'use client'

// ============================================================
// Gestionnaire générique : tableau + recherche + pagination +
// modale de création/édition générée depuis la configuration.
// ============================================================
import { useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2, UploadCloud, X, Loader2, Eye, FileText, ImageIcon, Check, Images } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useToast } from '@/hooks/use-toast'
import { StatusBadge } from '@/components/site/ui'
import { useAdminList, useSaveMutation, useDeleteMutation, uploadFile, parseMedia, usePublicData } from '@/lib/client'
import { ADMIN_RESOURCES, type FieldDef } from './resource-config'

type Item = Record<string, unknown>

const STATUS_LABELS: Record<string, string> = {
  PREPARATION: 'En préparation', EN_COURS: 'En cours', TERMINE: 'Terminé', SUSPENDU: 'Suspendu',
  EN_ATTENTE: 'En attente', VERIFIE: 'Vérifié', REJETE: 'Rejeté', REJETEE: 'Rejetée', APPROUVEE: 'Approuvée',
  USD: 'USD', CDF: 'CDF', EUR: 'EUR',
  VIREMENT: 'Virement', ESPECES: 'Espèces', MOBILE: 'Mobile money', AUTRE: 'Autre',
  INSTITUTIONNEL: 'Institutionnel', TECHNIQUE: 'Technique', FINANCIER: 'Financier',
  ACTUALITE: 'Actualité', COMMUNIQUE: 'Communiqué', RAPPORT: 'Rapport', ANNONCE: 'Annonce',
  EVENEMENT: 'Événement', TEMOIGNAGE: 'Témoignage', IMAGE: 'Image', VIDEO: 'Vidéo',
  F: 'Féminin', M: 'Masculin',
}

function display(value: unknown, type?: string): React.ReactNode {
  if (value === null || value === undefined || value === '') return <span className="text-slate-300">—</span>
  switch (type) {
    case 'status':
      if (['PREPARATION', 'EN_COURS', 'TERMINE', 'SUSPENDU', 'EN_ATTENTE', 'VERIFIE', 'REJETE', 'REJETEE', 'APPROUVEE'].includes(String(value))) {
        return <StatusBadge status={String(value)} />
      }
      return STATUS_LABELS[String(value)] || String(value)
    case 'date':
      return new Date(String(value)).toLocaleDateString('fr-FR')
    case 'datetime':
      return new Date(String(value)).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
    case 'money':
      return Number(value).toLocaleString('fr-FR')
    case 'boolean':
      return value ? '✔' : '—'
    case 'media': {
      const list = parseMedia(value)
      return list.length > 0 ? (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1e4fa3]">
          <ImageIcon className="h-3.5 w-3.5" /> {list.length}
        </span>
      ) : (
        <span className="text-slate-300">—</span>
      )
    }
    default: {
      const s = String(value)
      return s.length > 60 ? `${s.slice(0, 60)}…` : s
    }
  }
}

function toInputValue(v: unknown, type: string): string {
  if (v === null || v === undefined) return ''
  if (type === 'date') {
    const d = new Date(String(v))
    return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
  }
  if (type === 'datetime') {
    const d = new Date(String(v))
    return isNaN(d.getTime()) ? '' : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  }
  if (type === 'select') return String(v)
  return String(v)
}

export default function ResourceManager({ resource }: { resource: string }) {
  const config = ADMIN_RESOURCES[resource]
  const { toast } = useToast()

  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<Item | null>(null)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<Item | null>(null)
  const [viewing, setViewing] = useState<Item | null>(null)

  const perPage = 20
  const { data, isLoading, refetch } = useAdminList<Item>(resource, { q, page, perPage })
  const items = data?.items || []
  const total = data?.total || 0
  const pages = Math.max(1, Math.ceil(total / perPage))

  const save = useSaveMutation(resource)
  const remove = useDeleteMutation(resource)

  useEffect(() => setPage(1), [q, resource])

  if (!config) return null

  const submitForm = async (e: React.FormEvent<HTMLFormElement>, item: Item | null, detectedMediaType?: string) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const payload: Record<string, unknown> = {}
    for (const f of config.fields) {
      switch (f.type) {
        case 'boolean':
          payload[f.name] = fd.get(f.name) === 'on'
          break
        case 'media': {
          const raw = String(fd.get(f.name) || '')
          const urls = raw ? raw.split('\n').map((s) => s.trim()).filter(Boolean) : []
          payload[f.name] = urls
          break
        }
        default:
          payload[f.name] = String(fd.get(f.name) ?? '')
      }
    }
    if (resource === 'gallery' && detectedMediaType) payload.mediaType = detectedMediaType
    try {
      await save.mutateAsync(payload)
      setEditing(null)
      setCreating(false)
    } catch {
      // toast déjà affiché par la mutation
    }
  }

  const toggleStatus = async (item: Item) => {
    if (!config.statusKey) return
    const map: Record<string, string> = {
      EN_ATTENTE: 'APPROUVEE', APPROUVEE: 'REJETEE', REJETEE: 'EN_ATTENTE',
      VERIFIE: 'REJETE', REJETE: 'EN_ATTENTE',
      PREPARATION: 'EN_COURS', EN_COURS: 'TERMINE', TERMINE: 'SUSPENDU', SUSPENDU: 'PREPARATION',
    }
    const next = map[String(item[config.statusKey])]
    if (!next) return
    await save.mutateAsync({ [config.statusKey]: next })
  }

  const confirmDelete = async () => {
    if (!deleting) return
    try {
      await remove.mutateAsync(String(deleting.id))
    } finally {
      setDeleting(null)
    }
  }

  const FormDialog = ({ item, open, onClose }: { item: Item | null; open: boolean; onClose: () => void }) => {
    const [detectedMediaType, setDetectedMediaType] = useState<string | undefined>(undefined)
    return (
      <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto nice-scroll">
        <DialogHeader>
          <DialogTitle className="text-left">
            {item ? 'Modifier' : 'Ajouter'} — {config.singular}
          </DialogTitle>
          <DialogDescription className="text-left">
            Les champs marqués * sont obligatoires. Enregistrez pour publier les modifications sur le site.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => submitForm(e, item, detectedMediaType)} className="grid gap-4 sm:grid-cols-2">
          {config.fields.map((f) => (
            <FieldInput
              key={f.name}
              field={f}
              item={item}
              onMediaTypeChange={f.name === 'url' && resource === 'gallery' ? setDetectedMediaType : undefined}
            />
          ))}
          <div className="col-span-full flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="rounded-full">
              Annuler
            </Button>
            <Button type="submit" disabled={save.isPending} className="rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white">
              {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
      </Dialog>
    )
  }

  return (
    <div>
      {/* Barre d'outils */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-[#14213d]">{config.label}</h2>
          <p className="text-sm text-slate-500">{total} élément{total > 1 ? 's' : ''} enregistré{total > 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={config.searchPlaceholder}
              className="pl-9"
              aria-label={`Rechercher dans ${config.label}`}
            />
          </div>
          {!config.readOnly && (
            <Button
              onClick={() => setCreating(true)}
              className="rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white whitespace-nowrap"
            >
              <Plus className="mr-1.5 h-4 w-4" /> Ajouter
            </Button>
          )}
        </div>
      </div>

      {/* Tableau */}
      <div className="mt-5 overflow-hidden rounded-2xl ring-1 ring-slate-200">
        <div className="overflow-x-auto nice-scroll">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                {config.columns.map((c) => (
                  <TableHead key={c.key} className="whitespace-nowrap font-black text-[#14213d]">
                    {c.label}
                  </TableHead>
                ))}
                <TableHead className="text-right font-black text-[#14213d]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={config.columns.length + 1} className="py-10 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-300" />
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={config.columns.length + 1} className="py-10 text-center text-sm text-slate-500">
                    {q ? 'Aucun résultat pour cette recherche.' : 'Aucun élément pour le moment — cliquez sur « Ajouter » pour commencer.'}
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={String(item.id)} className="hover:bg-slate-50/70">
                    {config.columns.map((c) => (
                      <TableCell key={c.key} className="max-w-56 truncate text-sm">
                        {display(item[c.key], c.type)}
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setViewing(item)} aria-label="Consulter">
                          <Eye className="h-4 w-4 text-slate-500" />
                        </Button>
                        {!config.readOnly && (
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditing(item)} aria-label="Modifier">
                            <Pencil className="h-4 w-4 text-[#1e4fa3]" />
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => setDeleting(item)}
                          aria-label="Supprimer"
                        >
                          <Trash2 className="h-4 w-4 text-[#c8102e]" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full">
            Précédent
          </Button>
          <span className="text-sm font-bold text-slate-500">
            Page {page} / {pages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded-full">
            Suivant
          </Button>
        </div>
      )}

      {/* Modales */}
      <FormDialog item={null} open={creating} onClose={() => setCreating(false)} />
      {editing && <FormDialog key={String(editing.id)} item={editing} open onClose={() => setEditing(null)} />}

      {/* Consultation rapide */}
      <Dialog open={Boolean(viewing)} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto nice-scroll">
          {viewing && (
            <>
              <DialogHeader>
                <DialogTitle className="text-left">{String(viewing[config.titleKey] ?? 'Détail')}</DialogTitle>
                <DialogDescription className="text-left">Consultation complète de l’élément.</DialogDescription>
              </DialogHeader>
              <dl className="space-y-3 text-sm">
                {Object.entries(viewing)
                  .filter(([k]) => !['id'].includes(k))
                  .map(([k, v]) => (
                    <div key={k} className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                      <dt className="font-bold text-slate-500">{k}</dt>
                      <dd className="col-span-2 break-words text-slate-800">
                        {k === 'cvFile' && typeof v === 'string' && v ? (
                          <a href={String(v)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-bold text-[#1e4fa3] hover:underline">
                            <FileText className="h-4 w-4" /> Ouvrir le CV
                          </a>
                        ) : (
                          display(v)
                        )}
                      </dd>
                    </div>
                  ))}
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation de suppression */}
      <AlertDialog open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Supprimer « {deleting ? String(deleting[config.titleKey] ?? '') : ''} » ? Cette action est définitive.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                confirmDelete()
              }}
              className="rounded-full bg-[#c8102e] hover:bg-[#a50d26]"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

/* ---------------- Champ de formulaire générique ---------------- */

function FieldInput({ field, item, onMediaTypeChange }: { field: FieldDef; item: Item | null; onMediaTypeChange?: (type: string) => void }) {
  const value = item ? item[field.name] : undefined
  const isEditingMedia = field.type === 'media'
  const isSingleMedia = field.name === 'logo' || field.name === 'photo' || field.name === 'url' || field.name === 'file'
  const initialMedia = useMemo(() => {
    if (!isEditingMedia) return null
    if (isSingleMedia) {
      const v = value ? String(value) : ''
      return v ? [v] : []
    }
    return parseMedia(value)
  }, [isEditingMedia, field.name, value, isSingleMedia])

  const [mediaList, setMediaList] = useState<string[]>(initialMedia || [])
  const [boolValue, setBoolValue] = useState<boolean>(Boolean(value ?? true))
  const [uploading, setUploading] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const { toast } = useToast()

  const common = 'bg-white'

  const doUpload = async (file: File) => {
    setUploading(true)
    try {
      const res = await uploadFile(file)
      if (res.mediaType) onMediaTypeChange?.(res.mediaType)
      setMediaList((prev) => {
        if (isSingleMedia) {
          return [res.url]
        }
        return [...prev, res.url]
      })
    } catch (err) {
      toast({ title: 'Téléversement impossible', description: err instanceof Error ? err.message : '', variant: 'destructive' })
    } finally {
      setUploading(false)
    }
  }

  const wrap = (children: React.ReactNode) => (
    <div className={field.full || isEditingMedia ? 'sm:col-span-2' : ''}>
      <Label htmlFor={`f-${field.name}`} className="text-sm font-bold text-[#14213d]">
        {field.label} {field.required && <span className="text-[#c8102e]">*</span>}
      </Label>
      <div className="mt-1.5">{children}</div>
      {field.help && <p className="mt-1 text-xs text-slate-400">{field.help}</p>}
    </div>
  )

  switch (field.type) {
    case 'textarea':
      return wrap(
        <Textarea
          id={`f-${field.name}`}
          name={field.name}
          rows={field.rows || 3}
          required={field.required}
          placeholder={field.placeholder}
          defaultValue={String(value ?? '')}
          className={common}
        />,
      )
    case 'number':
      return wrap(
        <Input
          id={`f-${field.name}`}
          name={field.name}
          type="number"
          step="any"
          required={field.required}
          defaultValue={value === null || value === undefined || value === '' ? '' : String(value)}
          className={common}
        />,
      )
    case 'date':
      return wrap(
        <Input
          id={`f-${field.name}`}
          name={field.name}
          type="date"
          required={field.required}
          defaultValue={toInputValue(value, 'date')}
          className={common}
        />,
      )
    case 'datetime':
      return wrap(
        <Input
          id={`f-${field.name}`}
          name={field.name}
          type="datetime-local"
          required={field.required}
          defaultValue={toInputValue(value, 'datetime')}
          className={common}
        />,
      )
    case 'select':
      return wrap(
        <Select name={field.name} defaultValue={String(value ?? field.options?.[0]?.value ?? '')}>
          <SelectTrigger id={`f-${field.name}`} className={common} aria-label={field.label}>
            <SelectValue placeholder="Choisir…" />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {STATUS_LABELS[o.label] || o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>,
      )
    case 'boolean':
      return wrap(
        <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200 cursor-pointer">
          <Checkbox
            checked={boolValue}
            onCheckedChange={(c) => {
              setBoolValue(Boolean(c))
              const input = document.getElementById(`bool-${field.name}`) as HTMLInputElement | null
              if (input) input.checked = Boolean(c)
            }}
            aria-label={field.label}
          />
          <input
            type="checkbox"
            id={`bool-${field.name}`}
            name={field.name}
            checked={boolValue}
            readOnly
            className="hidden"
          />
          <span className="text-sm font-semibold text-[#14213d]">{field.label}</span>
        </label>,
      )
    case 'media':
      return wrap(
        <div>
          <input type="hidden" name={field.name} value={mediaList.join('\n')} />
          <div className="space-y-2">
            {mediaList.map((url, i) => (
              <div key={i} className="flex items-center gap-2 rounded-xl bg-white p-2 ring-1 ring-slate-200">
                { /\.(mp4|webm|mov)$/i.test(url) ? (
                  <video src={url} className="h-10 w-10 rounded-lg object-cover" muted preload="metadata" />
                ) : /\.(jpg|jpeg|png|webp|gif)$/i.test(url) || (url.startsWith('/api/files/') && field.name !== 'file' && field.name !== 'documents') ? (
                  <img src={url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                ) : (
                  <FileText className="h-5 w-5 shrink-0 text-slate-400" />
                )}
                <span className="min-w-0 flex-1 truncate text-xs text-slate-500">{url}</span>
                <button
                  type="button"
                  onClick={() => setMediaList((prev) => prev.filter((_, j) => j !== i))}
                  className="rounded-full p-1 text-slate-400 hover:bg-red-50 hover:text-[#c8102e]"
                  aria-label="Retirer ce fichier"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <div className="grid gap-2 sm:grid-cols-2">
              <label
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-500 transition hover:border-[#c8102e]/40 hover:bg-red-50/40"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Téléversement…
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4 text-[#c8102e]" /> Téléverser un fichier
                  </>
                )}
                <input
                  type="file"
                  className="sr-only"
                  accept={field.name === 'url'
                    ? 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm'
                    : 'image/jpeg,image/png,image/webp,image/gif,application/pdf,.doc,.docx,.xls,.xlsx'}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) doUpload(f)
                    e.target.value = ''
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-500 transition hover:border-[#1e4fa3]/40 hover:bg-blue-50/40"
              >
                <Images className="h-4 w-4 text-[#1e4fa3]" /> Choisir dans la galerie
              </button>
            </div>
            <Input
              placeholder="…ou collez une URL ici puis appuyez sur Entrée"
              className={common}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  const input = e.currentTarget
                  const v = input.value.trim()
                  if (v) {
                    setMediaList((prev) => (field.name === 'logo' || field.name === 'photo' || field.name === 'url' || field.name === 'file' ? [v] : [...prev, v]))
                    input.value = ''
                  }
                }
              }}
            />
          </div>
          <GalleryPickerDialog
            open={pickerOpen}
            onClose={() => setPickerOpen(false)}
            multiple={!isSingleMedia}
            onPick={(urls) =>
              setMediaList((prev) =>
                isSingleMedia ? urls.slice(0, 1) : [...prev, ...urls.filter((u) => !prev.includes(u))],
              )
            }
          />
        </div>,
      )
    default:
      return wrap(
        <Input
          id={`f-${field.name}`}
          name={field.name}
          required={field.required}
          placeholder={field.placeholder}
          defaultValue={String(value ?? '')}
          className={common}
        />,
      )
  }
}

/* ---------------- Sélecteur : choisir des photos depuis la galerie ---------------- */

function GalleryPickerDialog({
  open,
  onClose,
  multiple,
  onPick,
}: {
  open: boolean
  onClose: () => void
  multiple: boolean
  onPick: (urls: string[]) => void
}) {
  const { data, isLoading } = usePublicData('gallery', '', open)
  const items = (data?.items || []).filter((g) => String(g.mediaType) !== 'VIDEO')
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    if (open) setSelected([])
  }, [open])

  const toggle = (url: string) => {
    setSelected((prev) =>
      multiple
        ? prev.includes(url)
          ? prev.filter((u) => u !== url)
          : [...prev, url]
        : [url],
    )
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto nice-scroll">
        <DialogHeader>
          <DialogTitle className="text-left">Choisir dans la galerie</DialogTitle>
          <DialogDescription className="text-left">
            Sélectionnez {multiple ? 'une ou plusieurs photos' : 'une photo'} déjà publiée dans la galerie du site.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm leading-relaxed text-slate-500">
            Aucune photo publiée dans la galerie pour le moment.
            <br />
            Ajoutez d’abord des photos dans le module « Galerie », puis revenez les choisir ici.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {items.map((g) => {
                const url = String(g.url)
                const isSel = selected.includes(url)
                return (
                  <button
                    type="button"
                    key={String(g.id)}
                    onClick={() => toggle(url)}
                    className={`group relative overflow-hidden rounded-xl ring-2 transition ${isSel ? 'ring-[#c8102e]' : 'ring-transparent hover:ring-slate-300'}`}
                    aria-pressed={isSel}
                    aria-label={`Choisir ${String(g.title)}`}
                  >
                    <img src={url} alt={String(g.title)} loading="lazy" className="h-28 w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent p-1.5 text-left text-[11px] font-bold text-white">
                      {String(g.title)}
                    </span>
                    {isSel && (
                      <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#c8102e] text-white shadow">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose} className="rounded-full">
                Annuler
              </Button>
              <Button
                type="button"
                disabled={selected.length === 0}
                onClick={() => {
                  onPick(selected)
                  onClose()
                }}
                className="rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white"
              >
                <Check className="mr-1.5 h-4 w-4" />
                Utiliser {selected.length > 1 ? `${selected.length} photos` : 'cette photo'}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
