'use client'

// ============================================================
// PAGE CONTACT : coordonnées, carte, formulaire enregistré en base
// ============================================================
import { useState } from 'react'
import { Mail, Phone, MapPin, UserRound, Send, Loader2, CheckCircle2, Facebook } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { PageHero } from '@/components/site/ui'
import { useStats } from '@/lib/client'
import { SITE, waLink } from '@/lib/site'

export default function ContactPage() {
  const { toast } = useToast()
  const { data } = useStats()
  const mapUrl = data?.stats.mapEmbedUrl || 'https://www.openstreetmap.org/export/embed.html?bbox=11.0%2C-14.0%2C32.0%2C6.0&layer=mapnik'

  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    const form = e.currentTarget
    const fd = new FormData(form)
    const name = String(fd.get('name') || '').trim()
    const message = String(fd.get('message') || '').trim()
    if (name.length < 2 || message.length < 5) {
      toast({
        title: 'Champs incomplets',
        description: 'Merci de renseigner votre nom (2+ caractères) et votre message (5+ caractères).',
        variant: 'destructive',
      })
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: fd.get('email'),
          phone: fd.get('phone'),
          subject: fd.get('subject'),
          message,
        }),
      })
      const json = (await res.json()) as { ok: boolean; error?: string }
      if (!json.ok) throw new Error(json.error || 'Envoi impossible.')
      setDone(true)
      toast({ title: 'Message envoyé !', description: 'Nous vous répondrons dans les meilleurs délais.' })
      form.reset()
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

  return (
    <>
      <PageHero
        badge="Contact"
        title="Contactez-nous"
        subtitle="Une question, une idée de partenariat, un besoin d’assistance ? Écrivez-nous — nous lisons chaque message."
        image="/images/terrain/foire-communautaire.jpg"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-5">
            {/* Coordonnées */}
            <aside className="space-y-4 lg:col-span-2">
              <div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100">
                <div className="rounded-xl bg-red-50 p-3">
                  <UserRound className="h-6 w-6 text-[#c8102e]" />
                </div>
                <div>
                  <p className="font-extrabold text-[#14213d]">{SITE.representative}</p>
                  <p className="text-sm text-slate-500">{SITE.representativeRole} — {SITE.country}</p>
                </div>
              </div>

              <a
                href={`mailto:${SITE.email}`}
                className="flex items-start gap-4 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100 transition hover:bg-blue-50/50"
              >
                <div className="rounded-xl bg-blue-50 p-3">
                  <Mail className="h-6 w-6 text-[#1e4fa3]" />
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-[#14213d]">Adresse électronique</p>
                  <p className="break-all text-sm text-slate-500">{SITE.email}</p>
                </div>
              </a>

              <div className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-green-50 p-3">
                    <Phone className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="font-extrabold text-[#14213d]">Téléphones / WhatsApp</p>
                    <div className="mt-1.5 space-y-1">
                      {SITE.whatsapp.map((n) => (
                        <a
                          key={n}
                          href={waLink(n)}
                          target="_blank"
                          rel="noreferrer"
                          className="block text-sm font-bold text-green-700 hover:underline"
                        >
                          {n}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <a
                href={SITE.facebook}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-4 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100 transition hover:bg-blue-50/50"
              >
                <div className="rounded-xl p-3 bg-[#1877f2]/10">
                  <Facebook className="h-6 w-6 text-[#1877f2]" />
                </div>
                <div>
                  <p className="font-extrabold text-[#14213d]">Réseaux sociaux</p>
                  <p className="text-sm text-slate-500">Page Facebook officielle</p>
                </div>
              </a>

              <div className="flex items-start gap-4 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100">
                <div className="rounded-xl bg-amber-50 p-3">
                  <MapPin className="h-6 w-6 text-[#b98200]" />
                </div>
                <div>
                  <p className="font-extrabold text-[#14213d]">Siège</p>
                  <p className="text-sm text-slate-500">{SITE.country}</p>
                </div>
              </div>
            </aside>

            {/* Formulaire + carte */}
            <div className="space-y-8 lg:col-span-3">
              {done ? (
                <div className="rounded-3xl bg-green-50 p-10 text-center ring-1 ring-green-200 anim-scale-in">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
                  <h2 className="mt-4 text-xl font-black text-[#14213d]">Message bien reçu !</h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    Votre message a été enregistré et sera traité par notre équipe. Merci de nous
                    avoir écrit.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setDone(false)}
                    className="mt-6 rounded-full border-green-300 text-green-700 hover:bg-green-100"
                  >
                    Écrire un autre message
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  className="space-y-5 rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-100 sm:p-8"
                  noValidate
                >
                  <h2 className="text-lg font-black text-[#14213d]">Envoyez-nous un message</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="c-name">Nom complet *</Label>
                      <Input id="c-name" name="name" required minLength={2} maxLength={120} className="bg-white" autoComplete="name" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-email">Adresse électronique</Label>
                      <Input id="c-email" name="email" type="email" maxLength={200} className="bg-white" autoComplete="email" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-phone">Téléphone</Label>
                      <Input id="c-phone" name="phone" maxLength={60} placeholder="+243 …" className="bg-white" autoComplete="tel" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-subject">Sujet</Label>
                      <Input id="c-subject" name="subject" maxLength={200} placeholder="Objet de votre message…" className="bg-white" />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="c-message">Message *</Label>
                      <Textarea
                        id="c-message"
                        name="message"
                        required
                        minLength={5}
                        maxLength={5000}
                        rows={6}
                        placeholder="Écrivez votre message ici…"
                        className="bg-white"
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white shadow-lg h-12 text-base sm:w-auto sm:px-10"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Envoi en cours…
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-5 w-5" /> Envoyer le message
                      </>
                    )}
                  </Button>
                </form>
              )}

              {/* Carte de localisation */}
              <div className="overflow-hidden rounded-3xl ring-1 ring-slate-100">
                <iframe
                  title="Carte de localisation de l’organisation"
                  src={mapUrl}
                  className="h-72 w-full border-0 sm:h-80"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
