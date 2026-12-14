'use client'

// ============================================================
// PAGE DEVENIR BÉNÉVOLE — inscription enregistrée en base de données
// ============================================================
import { useRef, useState } from 'react'
import { UploadCloud, CheckCircle2, HeartHandshake, Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { PageHero } from '@/components/site/ui'
import { usePublicData } from '@/lib/client'
import { SITE, waMessageLink } from '@/lib/site'

const AVAILABILITIES = ['Temps plein', 'Mi-temps', 'Week-ends', 'Soirées', 'Occasionnel', 'À distance']

export default function BenevolatPage() {
  const { toast } = useToast()
  const { data: domainsData } = usePublicData('domains')
  const domains = domainsData?.items || []

  const [submitting, setSubmitting] = useState(false)
  const [cvName, setCvName] = useState('')
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [done, setDone] = useState(false)
  const [waUrl, setWaUrl] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    const form = new FormData(e.currentTarget)
    const g = (k: string) => String(form.get(k) || '').trim()

    // Message détaillé pré-rempli et envoyé directement sur WhatsApp
    const message = [
      '*CANDIDATURE BÉNÉVOLE — ONGD LUVHES FAMILLE ESENGO*',
      '',
      '1. IDENTITÉ',
      `Nom : ${g('lastName') || '—'}`,
      g('postName') ? `Postnom : ${g('postName')}` : 'Postnom : —',
      `Prénom : ${g('firstName') || '—'}`,
      `Sexe : ${g('sex') === 'M' ? 'Masculin' : 'Féminin'}`,
      g('birthDate') ? `Date de naissance : ${g('birthDate')}` : 'Date de naissance : —',
      g('profession') ? `Profession : ${g('profession')}` : 'Profession : —',
      '',
      '2. COORDONNÉES',
      `Téléphone : ${g('phone') || '—'}`,
      g('email') ? `E-mail : ${g('email')}` : 'E-mail : —',
      g('address') ? `Adresse : ${g('address')}` : 'Adresse : —',
      '',
      '3. ENGAGEMENT',
      g('desiredDomain') ? `Domaine souhaité : ${g('desiredDomain')}` : 'Domaine souhaité : —',
      g('availability') ? `Disponibilité : ${g('availability')}` : 'Disponibilité : —',
      g('skills') ? `Compétences : ${g('skills')}` : 'Compétences : —',
      g('message') ? `Message : ${g('message')}` : 'Message : —',
      cvFile ? `CV : transmis via le site (${cvFile.name})` : 'CV : non joint',
    ].join('\n')

    const url = waMessageLink(SITE.formWhatsapp, message)
    setWaUrl(url)
    // Ouverture de WhatsApp dans le geste utilisateur (non bloqué)
    window.open(url, '_blank', 'noopener')

    setSubmitting(true)
    try {
      if (cvFile) form.append('cv', cvFile)
      const res = await fetch('/api/volunteers', { method: 'POST', body: form })
      const json = (await res.json()) as { ok: boolean; error?: string }
      if (!json.ok) throw new Error(json.error || 'Envoi impossible.')
      setDone(true)
      toast({
        title: 'Candidature envoyée !',
        description: 'Merci pour votre engagement. Notre équipe vous contactera bientôt.',
      })
    } catch (err) {
      toast({
        title: 'Envoi impossible',
        description: err instanceof Error ? err.message : 'Vérifiez les champs et réessayez.',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <>
        <PageHero badge="Bénévolat" title="Candidature reçue" image="/images/terrain/education-communautaire.webp" />
        <section className="bg-white py-20">
          <div className="mx-auto max-w-lg px-4 text-center anim-scale-in">
            <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
            <h2 className="mt-6 text-2xl font-black text-[#14213d]">Merci pour votre engagement !</h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              Votre candidature a été enregistrée dans notre base de données et préparée pour
              WhatsApp. Si la fenêtre WhatsApp ne s’est pas ouverte automatiquement, appuyez sur le
              bouton ci-dessous pour l’envoyer au {SITE.formWhatsapp}.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#1eb857]"
              >
                <Send className="h-4 w-4" /> Envoyer sur WhatsApp
              </a>
              <Button
                onClick={() => {
                  setDone(false)
                  setCvName('')
                  setCvFile(null)
                  formRef.current?.reset()
                }}
                variant="outline"
                className="rounded-full border-[#14213d]/20 text-[#14213d]"
              >
                Envoyer une autre candidature
              </Button>
            </div>
          </div>
        </section>
      </>
    )
  }

  const fieldClass = 'bg-white'

  return (
    <>
      <PageHero
        badge="Bénévolat"
        title="Devenir bénévole"
        subtitle="Rejoignez les volontaires qui font vivre nos actions : éducation, santé, solidarité, autonomisation…"
        image="/images/terrain/visite-vulnerables-1.webp"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mb-8 flex items-start gap-4 rounded-2xl bg-red-50 p-5 ring-1 ring-red-100">
            <HeartHandshake className="mt-1 h-8 w-8 shrink-0 text-[#c8102e]" />
            <p className="text-sm leading-relaxed text-slate-700">
              Remplissez le formulaire détaillé ci-dessous. Les champs marqués d’un astérisque (*)
              sont obligatoires. À l’envoi, votre candidature s’ouvre pré-remplie dans WhatsApp pour
              être transmise directement au {SITE.formWhatsapp} — et elle est aussi enregistrée en
              toute confidentialité dans la base de l’organisation.
            </p>
          </div>

          <form ref={formRef} onSubmit={onSubmit} className="space-y-8" noValidate>
            {/* Identité */}
            <fieldset className="rounded-2xl bg-slate-50 p-5 sm:p-6 ring-1 ring-slate-100">
              <legend className="px-2 text-sm font-black uppercase tracking-wider text-[#c8102e]">
                1. Identité
              </legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="lastName">Nom *</Label>
                  <Input id="lastName" name="lastName" required minLength={2} maxLength={100} className={fieldClass} autoComplete="family-name" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="postName">Postnom</Label>
                  <Input id="postName" name="postName" maxLength={100} className={fieldClass} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="firstName">Prénom *</Label>
                  <Input id="firstName" name="firstName" required minLength={2} maxLength={100} className={fieldClass} autoComplete="given-name" />
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Sexe *</Label>
                  <RadioGroup name="sex" defaultValue="F" className="flex gap-6 pt-1">
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="F" id="sexe-f" />
                      <Label htmlFor="sexe-f" className="font-normal">Féminin</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="M" id="sexe-m" />
                      <Label htmlFor="sexe-m" className="font-normal">Masculin</Label>
                    </div>
                  </RadioGroup>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="birthDate">Date de naissance</Label>
                  <Input id="birthDate" name="birthDate" type="date" className={fieldClass} max={new Date().toISOString().slice(0, 10)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="profession">Profession</Label>
                  <Input id="profession" name="profession" maxLength={150} className={fieldClass} />
                </div>
              </div>
            </fieldset>

            {/* Coordonnées */}
            <fieldset className="rounded-2xl bg-slate-50 p-5 sm:p-6 ring-1 ring-slate-100">
              <legend className="px-2 text-sm font-black uppercase tracking-wider text-[#c8102e]">
                2. Coordonnées
              </legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Téléphone *</Label>
                  <Input id="phone" name="phone" required minLength={6} maxLength={60} placeholder="+243 …" className={fieldClass} autoComplete="tel" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Adresse électronique</Label>
                  <Input id="email" name="email" type="email" maxLength={200} className={fieldClass} autoComplete="email" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="address">Adresse</Label>
                  <Input id="address" name="address" maxLength={300} placeholder="Avenue, quartier, commune, ville…" className={fieldClass} autoComplete="street-address" />
                </div>
              </div>
            </fieldset>

            {/* Engagement */}
            <fieldset className="rounded-2xl bg-slate-50 p-5 sm:p-6 ring-1 ring-slate-100">
              <legend className="px-2 text-sm font-black uppercase tracking-wider text-[#c8102e]">
                3. Engagement
              </legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="desiredDomain">Domaine d’intervention souhaité</Label>
                  <Select name="desiredDomain">
                    <SelectTrigger className={fieldClass} aria-label="Domaine souhaité">
                      <SelectValue placeholder="Choisir un domaine…" />
                    </SelectTrigger>
                    <SelectContent>
                      {domains.map((d) => (
                        <SelectItem key={String(d.id)} value={String(d.title)}>
                          {String(d.title)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="availability">Disponibilité</Label>
                  <Select name="availability">
                    <SelectTrigger className={fieldClass} aria-label="Disponibilité">
                      <SelectValue placeholder="Choisir une disponibilité…" />
                    </SelectTrigger>
                    <SelectContent>
                      {AVAILABILITIES.map((a) => (
                        <SelectItem key={a} value={a}>{a}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="skills">Compétences</Label>
                  <Textarea
                    id="skills"
                    name="skills"
                    maxLength={2000}
                    rows={3}
                    placeholder="Ex. : animation d’enfants, comptabilité, santé communautaire, mécanique, informatique…"
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="message">Message complémentaire</Label>
                  <Textarea
                    id="message"
                    name="message"
                    maxLength={5000}
                    rows={4}
                    placeholder="Dites-nous pourquoi vous souhaitez rejoindre l’organisation…"
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="cv">Curriculum Vitae (PDF ou Word, 8 Mo max)</Label>
                  <label
                    htmlFor="cv"
                    className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-slate-200 bg-white px-4 py-4 text-sm text-slate-500 transition hover:border-[#c8102e]/40 hover:bg-red-50/40"
                  >
                    <UploadCloud className="h-6 w-6 shrink-0 text-[#c8102e]" />
                    <span className="min-w-0 flex-1 truncate">
                      {cvName || 'Joindre un CV (facultatif)'}
                    </span>
                    <input
                      id="cv"
                      name="cv"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null
                        setCvFile(f)
                        setCvName(f ? f.name : '')
                      }}
                    />
                  </label>
                </div>
              </div>
            </fieldset>

            <Button
              type="submit"
              disabled={submitting}
              size="lg"
              className="w-full rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white shadow-lg h-12 text-base sm:w-auto sm:px-10"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Envoi en cours…
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" /> Envoyer ma candidature par WhatsApp
                </>
              )}
            </Button>
          </form>
        </div>
      </section>
    </>
  )
}
