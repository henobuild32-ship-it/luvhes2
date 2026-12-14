'use client'

// ============================================================
// PAGE PARTENAIRES
// La liste des partenaires n'est pas affichée pour le moment
// (vide, sans contenu fictif). La page propose directement le
// formulaire « Devenir partenaire de LUVHES FAMILLE ESENGO »,
// envoyé par WhatsApp au numéro officiel de l'organisation.
// ============================================================
import { useState } from 'react'
import { Loader2, CheckCircle2, Send, Handshake, HeartHandshake } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PageHero } from '@/components/site/ui'
import { SITE, waMessageLink } from '@/lib/site'

const PARTNERSHIP_TYPES = [
  { value: 'Institutionnel', label: 'Partenariat institutionnel' },
  { value: 'Technique', label: 'Partenariat technique' },
  { value: 'Financier', label: 'Partenariat financier' },
  { value: 'À discuter', label: 'À discuter ensemble' },
]

export default function PartenairesPage() {
  const [type, setType] = useState('Institutionnel')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [fallbackUrl, setFallbackUrl] = useState('')

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending) return
    const f = new FormData(e.currentTarget)
    const g = (k: string) => String(f.get(k) || '').trim()

    const lines = [
      '*DEMANDE DE PARTENARIAT*',
      `Organisation : ${g('orgName') || '—'}`,
      `Type de partenariat souhaité : ${type}`,
      `Personne de contact : ${g('contactName') || '—'}${g('contactRole') ? ` (${g('contactRole')})` : ''}`,
      `Téléphone : ${g('phone') || '—'}`,
      g('email') ? `E-mail : ${g('email')}` : null,
      g('city') ? `Ville / Pays : ${g('city')}` : null,
      '',
      'Présentation de l’organisation :',
      g('about') || '—',
      '',
      'Proposition de partenariat :',
      g('proposal') || '—',
    ].filter((l) => l !== null)

    const message = lines.join('\n')
    const url = waMessageLink(SITE.formWhatsapp, message)
    setFallbackUrl(url)

    // Ouverture de WhatsApp dans le geste utilisateur (non bloqué)
    window.open(url, '_blank', 'noopener')

    // Archive la demande dans la base (silencieux, ne bloque jamais l'envoi)
    setSending(true)
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: g('orgName') || g('contactName') || 'Partenaire',
          email: g('email') || undefined,
          phone: g('phone') || undefined,
          subject: `Demande de partenariat (${type})`,
          message: message.replace(/\*/g, ''),
        }),
      })
    } catch {
      /* la demande reste envoyée par WhatsApp */
    } finally {
      setSending(false)
      setSent(true)
    }
  }

  return (
    <>
      <PageHero
        badge="Partenariats"
        title="Devenir partenaire de LUVHES FAMILLE ESENGO"
        subtitle="Vous êtes une institution, une ONG, une entreprise ou un particulier qui souhaite accompagner les familles congolaises ? Construisons ensemble un partenariat utile et transparent."
        image="/images/terrain/foire-communautaire.jpg"
      />

      {/* ------- Devenir partenaire : formulaire envoyé par WhatsApp ------- */}
      <section id="devenir-partenaire" className="bg-white py-14 sm:py-20" aria-label="Devenir partenaire">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#c8102e]/10 px-4 py-1.5 text-sm font-bold text-[#c8102e]">
              <Handshake className="h-4 w-4" /> Devenir partenaire de LUVHES FAMILLE ESENGO
            </span>
            <h2 className="mt-4 text-2xl sm:text-3xl font-black text-[#14213d]">
              Construisons ensemble un partenariat
            </h2>
            <p className="mx-auto mt-3 max-w-xl leading-relaxed text-slate-600">
              Remplissez le formulaire ci-dessous : votre demande sera envoyée directement sur notre
              WhatsApp ({SITE.formWhatsapp}) et notre équipe vous répondra très vite.
            </p>
          </div>

          {sent ? (
            <div className="mt-10 rounded-3xl bg-green-50 p-8 text-center ring-1 ring-green-200 anim-scale-in">
              <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
              <h3 className="mt-4 text-xl font-black text-[#14213d]">Demande prête pour WhatsApp !</h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                Si WhatsApp ne s’est pas ouvert automatiquement, appuyez sur le bouton ci-dessous
                pour envoyer votre demande au {SITE.formWhatsapp}.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href={fallbackUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#1eb857]"
                >
                  <Send className="h-4 w-4" /> Envoyer sur WhatsApp
                </a>
                <Button
                  variant="outline"
                  onClick={() => setSent(false)}
                  className="rounded-full border-green-300 text-green-700 hover:bg-green-100"
                >
                  Remplir une autre demande
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-10 space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="orgName">Nom de l’organisation *</Label>
                  <Input id="orgName" name="orgName" required minLength={2} maxLength={150} className="bg-white" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ptype">Type de partenariat souhaité</Label>
                  <Select name="ptype" value={type} onValueChange={setType}>
                    <SelectTrigger id="ptype" className="bg-white" aria-label="Type de partenariat">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PARTNERSHIP_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contactName">Personne de contact *</Label>
                  <Input id="contactName" name="contactName" required minLength={2} maxLength={150} className="bg-white" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contactRole">Fonction</Label>
                  <Input id="contactRole" name="contactRole" maxLength={150} placeholder="Directeur, coordinatrice…" className="bg-white" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-phone">Téléphone / WhatsApp *</Label>
                  <Input id="p-phone" name="phone" required minLength={6} maxLength={60} placeholder="+243 …" className="bg-white" autoComplete="tel" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-email">E-mail</Label>
                  <Input id="p-email" name="email" type="email" maxLength={200} className="bg-white" autoComplete="email" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="city">Ville / Pays</Label>
                  <Input id="city" name="city" maxLength={150} placeholder="Ex. : Kinshasa, RDC" className="bg-white" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="about">Présentation de votre organisation</Label>
                  <Textarea id="about" name="about" rows={3} maxLength={3000} placeholder="Mission, domaines d’action, expérience…" className="bg-white" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="proposal">Votre proposition de partenariat *</Label>
                  <Textarea id="proposal" name="proposal" rows={4} required minLength={5} maxLength={5000} placeholder="Comment souhaitez-vous collaborer avec nous ?" className="bg-white" />
                </div>
              </div>
              <Button
                type="submit"
                disabled={sending}
                className="w-full rounded-full bg-[#25d366] hover:bg-[#1eb857] text-white shadow-lg h-12 text-base sm:w-auto sm:px-10"
              >
                {sending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Préparation…
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-5 w-5" /> Envoyer ma demande par WhatsApp
                  </>
                )}
              </Button>
              <p className="text-xs leading-relaxed text-slate-400">
                En cliquant, WhatsApp s’ouvre avec votre demande pré-remplie : il ne reste qu’à
                appuyer sur « Envoyer » dans l’application. Aucune information n’est publiée sur le site.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* ------- Encouragement (sans liste de partenaires) ------- */}
      <section className="relative overflow-hidden py-14 sm:py-20" style={{ background: 'var(--luvhes-gradient-navy)' }} aria-label="Appel aux partenaires">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <HeartHandshake className="mx-auto h-12 w-12 text-amber-300 anim-float" />
          <h2 className="mt-6 text-2xl sm:text-3xl font-black text-white leading-tight">
            Ensemble, l’espoir grandit plus vite
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-300">
            Chaque partenariat — institutionnel, technique ou financier — se traduit directement
            sur le terrain : enfants scolarisés, familles nourries, femmes autonomes.
          </p>
        </div>
      </section>
    </>
  )
}
