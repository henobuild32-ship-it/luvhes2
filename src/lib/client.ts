'use client'

// ============================================================
// Client HTTP + hooks de données (React Query)
// ============================================================
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { upload } from '@vercel/blob/client'
import { toast } from '@/hooks/use-toast'

export type ApiResult<T> = { ok: boolean; error?: string } & T

async function request<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body && !(init.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.method && init.method !== 'GET' ? { 'x-luvhes-client': 'web' } : {}),
        ...init?.headers,
      },
    })
    const json = (await res.json()) as ApiResult<T>
    if (!res.ok) {
      return { ...json, ok: false, error: json?.error || `Erreur ${res.status}` }
    }
    return json
  } catch {
    return { ok: false, error: 'Connexion au serveur impossible.' } as ApiResult<T>
  }
}

export const api = {
  get: <T,>(url: string) => request<T>(url),
  post: <T,>(url: string, body?: unknown) =>
    request<T>(url, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body ?? {}) }),
  patch: <T,>(url: string, body?: unknown) =>
    request<T>(url, { method: 'PATCH', body: JSON.stringify(body ?? {}) }),
  del: <T,>(url: string) => request<T>(url, { method: 'DELETE' }),
}

// ---------- Données publiques ----------

export type PublicItem = Record<string, unknown>

export function usePublicData(resource: string, params = '', enabled = true) {
  return useQuery({
    queryKey: ['public', resource, params],
    queryFn: () => api.get<{ items: PublicItem[] }>(`/api/public/${resource}${params}`),
    enabled,
    staleTime: 30_000,
    refetchInterval: 60_000,
  })
}

export type PublicStats = {
  projects: number
  activities: number
  domains: number
  gallery: number
  partners: number
  team: number
  publications: number
  raised: number
  currency: string
  donationMessage: string | null
  mapEmbedUrl: string | null
}

export function useStats() {
  return useQuery({
    queryKey: ['public', 'stats'],
    queryFn: () => api.get<{ stats: PublicStats }>('/api/public/stats'),
    staleTime: 30_000,
    refetchInterval: 60_000,
  })
}

// ---------- Helpers médias ----------

export function parseMedia(json: unknown): string[] {
  if (Array.isArray(json)) return json.filter((x) => typeof x === 'string')
  if (typeof json === 'string') {
    try {
      const arr = JSON.parse(json)
      return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []
    } catch {
      return []
    }
  }
  return []
}

export function money(v: number, currency = 'USD'): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency, maximumFractionDigits: 0 }).format(v)
}

// ---------- Admin ----------

export type AdminUser = { id: string; name: string; email: string; role: string }

export function useAdminList<T = PublicItem>(
  resource: string | null,
  params: Record<string, string | number | undefined> = {},
) {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v))
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return useQuery({
    queryKey: ['admin', resource, suffix],
    queryFn: () => api.get<{ items: T[]; total: number; page: number; perPage: number }>(`/api/admin/${resource}${suffix}`),
    enabled: Boolean(resource),
  })
}

export function useInvalidateAdmin() {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['admin'] })
    qc.invalidateQueries({ queryKey: ['public'] })
  }
}

export function useSaveMutation(resource: string, id?: string) {
  const invalidate = useInvalidateAdmin()
  return useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = id
        ? await api.patch(`/api/admin/${resource}/${id}`, data)
        : await api.post(`/api/admin/${resource}`, data)
      if (!res.ok) throw new Error(res.error || 'Enregistrement impossible.')
      return res
    },
    onSuccess: () => {
      invalidate()
      toast({ title: 'Enregistré', description: 'Les modifications ont été enregistrées avec succès.' })
    },
    onError: (e: Error) => {
      toast({ title: 'Erreur', description: e.message, variant: 'destructive' })
    },
  })
}

export function useDeleteMutation(resource: string) {
  const invalidate = useInvalidateAdmin()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.del(`/api/admin/${resource}/${id}`)
      if (!res.ok) throw new Error(res.error || 'Suppression impossible.')
      return res
    },
    onSuccess: () => {
      invalidate()
      toast({ title: 'Supprimé', description: "L'élément a été supprimé." })
    },
    onError: (e: Error) => {
      toast({ title: 'Erreur', description: e.message, variant: 'destructive' })
    },
  })
}

export async function uploadFile(file: File): Promise<{ url: string; name: string; mediaType?: 'IMAGE' | 'VIDEO' | null }> {
  const config = await api.get<{ blobUpload: boolean }>('/api/admin/upload')
  if (!config.ok) throw new Error(config.error || 'Vérification du stockage impossible.')

  if (config.blobUpload) {
    let uploadable = file
    if (file.type.startsWith('image/') && file.type !== 'image/gif' && file.type !== 'image/webp') {
      try {
        const bitmap = await createImageBitmap(file)
        const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(bitmap.width * scale))
        canvas.height = Math.max(1, Math.round(bitmap.height * scale))
        const context = canvas.getContext('2d')
        if (context) {
          context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
          const optimized = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82))
          if (optimized) {
            const baseName = file.name.replace(/\.[^.]+$/, '')
            uploadable = new File([optimized], `${baseName}.webp`, { type: 'image/webp' })
          }
        }
        bitmap.close()
      } catch {
        // Conserve le fichier source si le navigateur ne sait pas le décoder.
      }
    }
    const blob = await upload(uploadable.name, uploadable, {
      access: 'public',
      handleUploadUrl: '/api/admin/upload',
      multipart: uploadable.size > 4.5 * 1024 * 1024,
    })
    return {
      url: blob.url,
      name: blob.pathname,
      mediaType: uploadable.type.startsWith('video/') ? 'VIDEO' : 'IMAGE',
    }
  }

  const form = new FormData()
  form.append('file', file)
  const res = await api.post<{ file: { url: string; name: string; mediaType?: 'IMAGE' | 'VIDEO' | null } }>('/api/admin/upload', form)
  if (!res.ok) throw new Error(res.error || 'Téléversement impossible.')
  return res.file
}
