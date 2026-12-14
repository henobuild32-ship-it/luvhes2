'use client'

// ============================================================
// ÉCRAN DE CONNEXION ADMINISTRATEUR
// ============================================================
import { useState } from 'react'
import { Lock, Loader2, LogIn, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { SITE } from '@/lib/site'

export default function LoginScreen({ onLoggedIn }: { onLoggedIn: () => void }) {
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-luvhes-client': 'web' },
        body: JSON.stringify({ email, password }),
      })
      const json = (await res.json()) as { ok: boolean; error?: string }
      if (!json.ok) throw new Error(json.error || 'Connexion impossible.')
      toast({ title: 'Bienvenue !', description: 'Connexion réussie à l’espace d’administration.' })
      onLoggedIn()
    } catch (err) {
      toast({
        title: 'Connexion refusée',
        description: err instanceof Error ? err.message : 'Vérifiez vos identifiants.',
        variant: 'destructive',
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16" style={{ background: 'var(--luvhes-gradient-navy)' }}>
      <div className="w-full max-w-md">
        <div className="mb-6 text-center anim-fade-up">
          <img
            src="/images/logo-luvhes.jpg"
            alt="Logo ONGD LUVHES FAMILLE ESENGO"
            className="mx-auto h-20 w-20 rounded-full object-cover ring-4 ring-amber-400/50 shadow-2xl"
          />
          <h1 className="mt-4 text-xl font-black text-white">{SITE.name}</h1>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-slate-300">
            <ShieldCheck className="h-4 w-4 text-amber-300" /> Espace d’administration sécurisé
          </p>
        </div>

        <form
          onSubmit={submit}
          className="rounded-3xl bg-white p-6 shadow-2xl anim-scale-in sm:p-8"
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Adresse électronique</Label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
                placeholder="admin@luvhes.org"
                className="bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password">Mot de passe</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="bg-white"
              />
            </div>
            <Button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white h-12 shadow-lg"
            >
              {busy ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Vérification…
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-5 w-5" /> Se connecter
                </>
              )}
            </Button>
          </div>
          <p className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Accès réservé aux utilisateurs autorisés. Après 5 tentatives échouées, l’accès est
            temporairement bloqué pendant 15 minutes.
          </p>
        </form>
      </div>
    </div>
  )
}
