'use client'

// ============================================================
// PARAMÈTRES : configuration publique (dons, carte) + connexion
// de la page Facebook (visible uniquement ici, côté administration)
// ============================================================
import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Save, RefreshCw, Link2, Unplug, CheckCircle2, Facebook } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { api } from '@/lib/client'

type FbConfig = {
  facebookPageId: string
  facebookPageName: string
  facebookUsername: string
  facebookAppId: string
  facebookAppSecret: string
  hasToken: boolean
  tokenType: string
  tokenExp: string | null
  lastSyncAt: string | null
  lastSyncStatus: string | null
  lastSyncError: string | null
}

export default function Settings() {
  const { toast } = useToast()
  const qc = useQueryClient()

  // --- Paramètres du site
  const { data: settingsData } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => api.get<{ settings: { donationCurrency: string; donationMessage: string | null; mapEmbedUrl: string | null } }>('/api/admin/settings'),
  })
  const [currency, setCurrency] = useState('USD')
  const [message, setMessage] = useState('')
  const [mapUrl, setMapUrl] = useState('')
  const [savingSettings, setSavingSettings] = useState(false)

  useEffect(() => {
    if (settingsData?.settings) {
      setCurrency(settingsData.settings.donationCurrency || 'USD')
      setMessage(settingsData.settings.donationMessage || '')
      setMapUrl(settingsData.settings.mapEmbedUrl || '')
    }
  }, [settingsData])

  const saveSettings = async () => {
    setSavingSettings(true)
    try {
      const res = await api.patch('/api/admin/settings', {
        donationCurrency: currency,
        donationMessage: message,
        mapEmbedUrl: mapUrl,
      })
      if (!res.ok) throw new Error(res.error || 'Erreur')
      toast({ title: 'Paramètres enregistrés' })
      qc.invalidateQueries({ queryKey: ['public'] })
    } catch (err) {
      toast({ title: 'Erreur', description: err instanceof Error ? err.message : '', variant: 'destructive' })
    } finally {
      setSavingSettings(false)
    }
  }

  // --- Page Facebook
  const { data: fbData, refetch: refetchFb, isLoading: fbLoading } = useQuery({
    queryKey: ['admin', 'facebook'],
    queryFn: () => api.get<{ config: FbConfig }>('/api/admin/facebook'),
  })
  const fb = fbData?.config

  const [pageId, setPageId] = useState('')
  const [token, setToken] = useState('')
  const [appId, setAppId] = useState('')
  const [appSecret, setAppSecret] = useState('')
  const [fbBusy, setFbBusy] = useState<string | null>(null)

  useEffect(() => {
    if (fb) {
      setPageId(fb.facebookPageId || '')
      setAppId(fb.facebookAppId || '')
      setAppSecret(fb.facebookAppSecret || '')
    }
  }, [fb])

  const fbAction = async (action: string, extra: Record<string, unknown> = {}) => {
    setFbBusy(action)
    try {
      const res = await api.post<{ name?: string; synced?: number; syncError?: string | null; error?: string }>(
        '/api/admin/facebook',
        { action, pageId, token, appId, appSecret, ...extra },
      )
      if (!res.ok) throw new Error(res.error || 'Action impossible.')
      toast({
        title:
          action === 'save'
            ? `Page connectée${res.name ? ` : ${res.name}` : ''}`
            : action === 'sync'
              ? `Synchronisation terminée (${res.synced ?? 0} publications)`
              : 'Effectué',
        description: res.syncError || undefined,
      })
      setToken('')
      refetchFb()
      qc.invalidateQueries({ queryKey: ['public', 'fb-posts'] })
      qc.invalidateQueries({ queryKey: ['public', 'fb-posts'] })
    } catch (err) {
      toast({ title: 'Erreur', description: err instanceof Error ? err.message : '', variant: 'destructive' })
    } finally {
      setFbBusy(null)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-black text-[#14213d]">Paramètres du site</h2>
        <p className="text-sm text-slate-500">Configuration publique : présentation des besoins, carte de localisation.</p>
      </div>

      {/* Paramètres publics */}
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="s-currency">Devise principale des dons</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger id="s-currency" className="bg-white" aria-label="Devise">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="CDF">CDF</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="s-message">Présentation des besoins (affichée sur la page « Faire un don »)</Label>
            <Textarea id="s-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="bg-white" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="s-map">Carte de localisation (URL d’intégration OpenStreetMap ou Google Maps)</Label>
            <Input id="s-map" value={mapUrl} onChange={(e) => setMapUrl(e.target.value)} className="bg-white" placeholder="https://www.openstreetmap.org/export/embed.html?…" />
          </div>
        </div>
        <Button
          onClick={saveSettings}
          disabled={savingSettings}
          className="mt-4 rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white"
        >
          {savingSettings ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Enregistrer les paramètres
        </Button>
      </div>

      {/* Connexion page Facebook */}
      <div>
        <h3 className="flex items-center gap-2 text-lg font-black text-[#14213d]">
          <Facebook className="h-5 w-5 text-[#1877f2]" /> Publication depuis la page Facebook
        </h3>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-500">
          Connectez la page officielle : les nouvelles publications de la page (photos, vidéos, annonces)
          apparaîtront automatiquement dans la rubrique « Actualités » du site. Collez ici l’identifiant
          de la page et le jeton d’accès générés depuis votre compte Meta for Developers.
        </p>

        {fbLoading ? (
          <Loader2 className="mt-5 h-6 w-6 animate-spin text-slate-300" />
        ) : (
          <>
            {fb?.facebookPageId && (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-green-50 p-4 ring-1 ring-green-200">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-[#14213d]">
                    Page connectée : {fb.facebookPageName || fb.facebookPageId}
                    {fb.facebookUsername ? ` (@${fb.facebookUsername})` : ''}
                  </p>
                  <p className="text-xs text-slate-500">
                    Jeton : {fb.tokenType === 'long' ? 'longue durée' : fb.tokenType || 'standard'}
                    {fb.tokenExp ? ` — valable jusqu’au ${new Date(fb.tokenExp).toLocaleDateString('fr-FR')}` : ''}
                    {fb.lastSyncAt ? ` · Dernière mise à jour : ${new Date(fb.lastSyncAt).toLocaleString('fr-FR')}` : ''}
                    {fb.lastSyncStatus === 'error' ? ` · Erreur : ${fb.lastSyncError}` : ''}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => fbAction('sync')}
                  disabled={fbBusy !== null}
                  className="rounded-full bg-[#14213d] hover:bg-[#0e1830] text-white"
                >
                  {fbBusy === 'sync' ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
                  Mettre à jour maintenant
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => fbAction('disconnect')}
                  disabled={fbBusy !== null}
                  className="rounded-full border-red-200 text-[#c8102e] hover:bg-red-50"
                >
                  <Unplug className="mr-1.5 h-4 w-4" /> Déconnecter
                </Button>
              </div>
            )}

            <div className="mt-4 grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fb-page">Identifiant de la page (Page ID)</Label>
                <Input id="fb-page" value={pageId} onChange={(e) => setPageId(e.target.value)} placeholder="Ex. : 61567805519174" className="bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fb-token">Jeton d’accès de la page</Label>
                <Input id="fb-token" value={token} onChange={(e) => setToken(e.target.value)} type="password" placeholder={fb?.hasToken ? '•••••••• (laisser vide pour conserver)' : 'Collez le jeton ici'} className="bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fb-app">App ID (facultatif — échange automatique)</Label>
                <Input id="fb-app" value={appId} onChange={(e) => setAppId(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fb-secret">App Secret (facultatif)</Label>
                <Input id="fb-secret" value={appSecret} onChange={(e) => setAppSecret(e.target.value)} type="password" placeholder={fb?.facebookAppSecret ? '••••••••' : ''} className="bg-white" />
              </div>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button
                  onClick={() => fbAction('save')}
                  disabled={fbBusy !== null || !pageId}
                  className="rounded-full bg-[#1877f2] hover:bg-[#0f63c4] text-white"
                >
                  {fbBusy === 'save' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Link2 className="mr-2 h-4 w-4" />}
                  Connecter la page
                </Button>
                <Button
                  variant="outline"
                  onClick={() => fbAction('test')}
                  disabled={fbBusy !== null || !pageId || !token}
                  className="rounded-full border-slate-200 text-[#14213d]"
                >
                  {fbBusy === 'test' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />}
                  Tester la connexion
                </Button>
              </div>
              <p className="text-xs leading-relaxed text-slate-400 sm:col-span-2">
                Guide rapide : sur developers.facebook.com, créez une application → générez un jeton
                d’accès de page avec les autorisations pages_show_list, pages_read_engagement et
                pages_manage_metadata → collez-le ci-dessus. Une notification (webhook) peut également
                être configurée à l’adresse <code className="rounded bg-slate-100 px-1">/api/facebook/webhook</code>.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
