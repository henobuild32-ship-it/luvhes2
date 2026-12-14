'use client'

// ============================================================
// PAGE FAIRE UN DON — pas d'objectif financier à atteindre :
// uniquement les moyens concrets de donner (Mobile Money avec
// logos, compte bancaire UBA) + promesse enregistrée en base
// (aucun paiement simulé).
// ============================================================
import { useState } from 'react'
import { Landmark, Copy, CheckCircle2, Loader2, HeartHandshake, ShieldCheck, Phone, Smartphone, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { PageHero } from '@/components/site/ui'
import { useStats } from '@/lib/client'
import { SITE, waMessageLink } from '@/lib/site'

const METHODS = [
  { value: 'MPESA', label: 'M-Pesa (Vodacom)' },
  { value: 'AIRTEL', label: 'Airtel Money' },
  { value: 'ORANGE', label: 'Orange Money' },
  { value: 'VIREMENT', label: 'Virement bancaire (UBA)' },
  { value: 'ESPECES', label: 'Versement en espèces' },
  { value: 'AUTRE', label: 'Autre moyen' },
]

export default function DonPage() {
  const { toast } = useToast()
  const { data } = useStats()
  const s = data?.stats

  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [method, setMethod] = useState('MPESA')

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    const form = new FormData(e.currentTarget)
    const amount = Number(form.get('amount'))
    if (!Number.isFinite(amount) || amount <= 0) {
      toast({ title: 'Montant invalide', description: 'Saisissez un montant supérieur à 0.', variant: 'destructive' })
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName: form.get('donorName'),
          donorContact: form.get('donorContact'),
          amount,
          currency: form.get('currency'),
          method,
          note: form.get('note'),
        }),
      })
      const json = (await res.json()) as { ok: boolean; error?: string }
      if (!json.ok) throw new Error(json.error || 'Envoi impossible.')
      setDone(true)
      toast({
        title: 'Promesse enregistrée !',
        description: 'Merci ! Nos équipes vérifieront la réception de votre contribution.',
      })
    } catch (err) {
      toast({
        title: 'Envoi impossible',
        description: err instanceof Error ? err.message : 'Réessayez.',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const copyValue = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toast({ title: `${label} copié`, description: value })
    } catch {
      toast({ title: label, description: `${value} — copiez ce numéro manuellement.` })
    }
  }

  return (
    <>
      <PageHero
        badge="Soutenir"
        title="Faire un don"
        subtitle="Chaque contribution, quelle que soit sa taille, est enregistrée, vérifiée et utilisée là où le besoin est le plus grand — avec transparence."
        image="/images/terrain/visite-vulnerables-1.webp"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Moyens de contribution */}
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl sm:text-3xl font-black text-[#14213d]">Comment donner ?</h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              Envoyez votre don en quelques secondes par Mobile Money ou par virement bancaire,
              puis enregistrez votre promesse ci-dessous pour le suivi transparent.
              {s?.donationMessage ? ' ' + s.donationMessage : ''}
            </p>
          </div>

          {/* Mobile Money avec logos */}
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {SITE.mobileMoney.map((mm) => (
              <article
                key={mm.operator}
                className="flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-100 card-lift"
              >
                <div className="flex h-24 w-full items-center justify-center rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                  <img src={mm.logo} alt={`Logo ${mm.operator}`} loading="lazy" className="max-h-16 w-auto object-contain" />
                </div>
                <p className="mt-4 text-sm font-bold uppercase tracking-wide text-slate-400">{mm.provider}</p>
                <p className="mt-1 font-mono text-2xl font-black tracking-wider text-[#c8102e]">{mm.number}</p>
                <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1e4fa3]" />
                  {mm.hint}
                </p>
                <div className="mt-4 flex w-full flex-col gap-2 sm:flex-row">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyValue(mm.raw, `Numéro ${mm.operator}`)}
                    className="flex-1 rounded-full border-[#14213d]/20 text-[#14213d]"
                    aria-label={`Copier le numéro ${mm.operator}`}
                  >
                    <Copy className="mr-1.5 h-4 w-4" /> Copier le numéro
                  </Button>
                  <a
                    href={waMessageLink(
                      SITE.formWhatsapp,
                      `Bonjour ONGD LUVHES FAMILLE ESENGO, je viens d'envoyer un don via ${mm.operator} au ${mm.number}. Voici le code de la transaction : …`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#25d366] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#1eb857]"
                  >
                    <Phone className="h-4 w-4" /> Envoyer la preuve
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Compte bancaire UBA */}
          <div className="mt-6 rounded-3xl p-[1.5px]" style={{ background: 'var(--luvhes-gradient-gold)' }}>
            <div className="rounded-3xl bg-white p-6 sm:p-8">
              <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                <div className="flex h-24 w-full items-center justify-center rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:w-64">
                  <img src="/images/paiement/uba.svg" alt="Logo UBA — United Bank for Africa" loading="lazy" className="max-h-16 w-auto object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="flex items-center gap-2 text-lg font-black text-[#14213d]">
                    <Landmark className="h-5 w-5 text-[#b98200]" /> Virement bancaire — {SITE.bank.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{SITE.bank.purpose}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <p className="font-mono text-xl font-black tracking-wider text-[#c8102e] sm:text-2xl">
                      {SITE.bank.account}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyValue(SITE.bank.account, 'Numéro de compte UBA')}
                      className="shrink-0 rounded-full border-[#14213d]/20"
                      aria-label="Copier le numéro de compte UBA"
                    >
                      <Copy className="mr-1.5 h-4 w-4" /> Copier le compte
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-5">
            {/* Formulaire de contribution */}
            <div className="space-y-8 lg:col-span-3">
              {done ? (
                <div className="rounded-3xl bg-green-50 p-8 text-center ring-1 ring-green-200 anim-scale-in">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
                  <h2 className="mt-4 text-xl font-black text-[#14213d]">Merci pour votre générosité !</h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    Votre promesse de contribution a été enregistrée. Après réception effective du
                    paiement Mobile Money ou du versement, elle sera vérifiée et comptabilisée par
                    notre responsable financier. Conservez votre preuve (code de transaction ou
                    bordereau de dépôt).
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setDone(false)}
                    className="mt-6 rounded-full border-green-300 text-green-700 hover:bg-green-100"
                  >
                    Enregistrer une autre contribution
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  className="space-y-5 rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-100 sm:p-8"
                  noValidate
                >
                  <h2 className="flex items-center gap-2 text-lg font-black text-[#14213d]">
                    <Smartphone className="h-5 w-5 text-[#c8102e]" /> Enregistrer ma contribution
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-500">
                    Aucun paiement en ligne n’est demandé ici : envoyez d’abord votre don via l’un des
                    moyens ci-dessus, puis enregistrez cette promesse pour le suivi transparent.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="donorName">Nom / organisation *</Label>
                      <Input id="donorName" name="donorName" required minLength={2} maxLength={150} className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="donorContact">Contact (téléphone ou e-mail)</Label>
                      <Input id="donorContact" name="donorContact" maxLength={200} className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="amount">Montant *</Label>
                      <Input
                        id="amount"
                        name="amount"
                        type="number"
                        min="0.5"
                        step="any"
                        required
                        placeholder="Ex. : 50"
                        className="bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="currency">Devise</Label>
                      <Select name="currency" defaultValue="USD">
                        <SelectTrigger id="currency" className="bg-white" aria-label="Devise">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">USD — Dollar</SelectItem>
                          <SelectItem value="CDF">CDF — Franc congolais</SelectItem>
                          <SelectItem value="EUR">EUR — Euro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="methodSelect">Moyen utilisé</Label>
                      <Select name="method" value={method} onValueChange={setMethod}>
                        <SelectTrigger id="methodSelect" className="bg-white" aria-label="Moyen utilisé">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {METHODS.map((m) => (
                            <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="note">Code de transaction / message (facultatif)</Label>
                      <Input id="note" name="note" maxLength={2000} placeholder="Code M-Pesa, Airtel, Orange… / à affecter à…" className="bg-white" />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white shadow-lg h-12 text-base sm:w-auto sm:px-10"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Enregistrement…
                      </>
                    ) : (
                      <>
                        <HeartHandshake className="mr-2 h-5 w-5" /> Enregistrer ma contribution
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>

            {/* Colonne latérale : transparence + contact */}
            <aside className="space-y-5 lg:col-span-2">
              <div className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-100">
                <h3 className="flex items-center gap-2 font-black text-[#14213d]">
                  <ShieldCheck className="h-5 w-5 text-green-600" /> Transparence
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                  <li>· Chaque contribution reçue est enregistrée et vérifiée par le responsable financier.</li>
                  <li>· Les dons anonymes sont acceptés ; vos données ne sont jamais publiées.</li>
                  <li>· Un reçu peut être établi sur simple demande par e-mail ou WhatsApp.</li>
                  <li>· Les paiements en ligne par carte seront ajoutés uniquement lorsqu’un prestataire sécurisé sera configuré.</li>
                </ul>
              </div>

              <div className="rounded-3xl bg-[#0e1830] p-6 text-white">
                <h3 className="flex items-center gap-2 font-black">
                  <Phone className="h-5 w-5 text-amber-300" /> Une question ?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Contactez la représentante de l’organisation :
                </p>
                <div className="mt-3 space-y-2">
                  {SITE.whatsapp.map((n) => (
                    <a
                      key={n}
                      href={`https://wa.me/${n.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-lg bg-white/10 px-3 py-2 text-sm font-bold text-amber-300 hover:bg-white/20"
                    >
                      {n}
                    </a>
                  ))}
                  <a href={`mailto:${SITE.email}`} className="block break-all px-1 text-sm text-slate-300 hover:text-amber-300">
                    {SITE.email}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
