'use client'

// ============================================================
// GESTION DES UTILISATEURS : comptes, rôles, activation
// ============================================================
import { useState } from 'react'
import { Loader2, Pencil, Trash2, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/client'
import { useToast } from '@/hooks/use-toast'
import { ROLE_LABELS } from '@/lib/permissions'

type User = {
  id: string
  name: string
  email: string
  role: string
  active: boolean
  lastLoginAt: string | null
  createdAt: string
}

const ROLE_OPTIONS = ['SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER', 'FINANCE_MANAGER', 'EDITOR']

export default function UsersManager() {
  const { toast } = useToast()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => api.get<{ items: User[] }>('/api/admin/users'),
  })
  const users = data?.items || []

  const [editing, setEditing] = useState<User | null>(null)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<User | null>(null)
  const [saving, setSaving] = useState(false)

  const refresh = () => qc.invalidateQueries({ queryKey: ['admin'] })

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>, user: User | null) => {
    e.preventDefault()
    if (saving) return
    const fd = new FormData(e.currentTarget)
    const payload: Record<string, unknown> = {
      name: fd.get('name'),
      email: fd.get('email'),
      role: fd.get('role'),
      active: fd.get('active') === 'on',
    }
    const password = String(fd.get('password') || '')
    if (password) payload.password = password
    if (!user && !password) {
      toast({ title: 'Mot de passe requis', description: 'Saisissez un mot de passe (8 caractères minimum).', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      const res = user
        ? await api.patch(`/api/admin/users/${user.id}`, payload)
        : await api.post('/api/admin/users', payload)
      if (!res.ok) throw new Error(res.error || 'Erreur')
      toast({ title: 'Enregistré', description: 'Le compte utilisateur a été enregistré.' })
      setEditing(null)
      setCreating(false)
      refresh()
    } catch (err) {
      toast({ title: 'Erreur', description: err instanceof Error ? err.message : '', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (u: User) => {
    const res = await api.patch(`/api/admin/users/${u.id}`, { active: !u.active })
    if (!res.ok) toast({ title: 'Erreur', description: res.error, variant: 'destructive' })
    else refresh()
  }

  const confirmDelete = async () => {
    if (!deleting) return
    const res = await api.del(`/api/admin/users/${deleting.id}`)
    if (!res.ok) toast({ title: 'Erreur', description: res.error, variant: 'destructive' })
    else {
      toast({ title: 'Supprimé', description: 'Le compte a été supprimé.' })
      refresh()
    }
    setDeleting(null)
  }

  const UserForm = ({ user, open, onClose }: { user: User | null; open: boolean; onClose: () => void }) => (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-left">{user ? 'Modifier le compte' : 'Nouvel utilisateur'}</DialogTitle>
          <DialogDescription className="text-left">
            Chaque rôle détermine les sections accessibles dans l’administration.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => onSubmit(e, user)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="u-name">Nom complet *</Label>
            <Input id="u-name" name="name" required minLength={2} maxLength={120} defaultValue={user?.name || ''} className="bg-white" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="u-email">Adresse électronique *</Label>
            <Input id="u-email" name="email" type="email" required maxLength={200} defaultValue={user?.email || ''} className="bg-white" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="u-role">Rôle *</Label>
            <Select name="role" defaultValue={user?.role || 'EDITOR'}>
              <SelectTrigger id="u-role" className="bg-white" aria-label="Rôle">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((r) => (
                  <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="u-password">
              {user ? 'Nouveau mot de passe (laisser vide pour conserver)' : 'Mot de passe * (8 caractères minimum)'}
            </Label>
            <Input
              id="u-password"
              name="password"
              type="password"
              minLength={user ? 0 : 8}
              autoComplete="new-password"
              className="bg-white"
            />
          </div>
          {user && (
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <Label htmlFor="u-active" className="font-semibold">Compte actif</Label>
              <input type="hidden" name="active" value={user.active ? 'on' : ''} />
              <Switch
                id="u-active"
                checked={user.active}
                onCheckedChange={() => {
                  user.active = !user.active
                  // force re-render via state in parent not needed — submit reads hidden input; simpler: set hidden value
                  const hidden = document.querySelector<HTMLInputElement>('input[name="active"]')
                  if (hidden) hidden.value = user.active ? 'on' : ''
                }}
              />
            </div>
          )}
          {!user && <input type="hidden" name="active" value="on" />}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="rounded-full">Annuler</Button>
            <Button type="submit" disabled={saving} className="rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-[#14213d]">Utilisateurs & permissions</h2>
          <p className="text-sm text-slate-500">
            {users.length} compte{users.length > 1 ? 's' : ''} — super administrateur, administrateur, responsable de projet, responsable financier, éditeur.
          </p>
        </div>
        <Button onClick={() => setCreating(true)} className="rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white whitespace-nowrap">
          <UserPlus className="mr-1.5 h-4 w-4" /> Ajouter un utilisateur
        </Button>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl ring-1 ring-slate-200">
        <div className="overflow-x-auto nice-scroll">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-black text-[#14213d]">Nom</TableHead>
                <TableHead className="font-black text-[#14213d]">E-mail</TableHead>
                <TableHead className="font-black text-[#14213d]">Rôle</TableHead>
                <TableHead className="font-black text-[#14213d]">Actif</TableHead>
                <TableHead className="font-black text-[#14213d]">Dernière connexion</TableHead>
                <TableHead className="text-right font-black text-[#14213d]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-300" />
                  </TableCell>
                </TableRow>
              ) : (
                users.map((u) => (
                  <TableRow key={u.id} className="hover:bg-slate-50/70">
                    <TableCell className="font-semibold text-[#14213d]">{u.name}</TableCell>
                    <TableCell className="text-sm">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="rounded-full border-[#14213d]/20 text-[#14213d] whitespace-nowrap">
                        {ROLE_LABELS[u.role] || u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Switch checked={u.active} onCheckedChange={() => toggleActive(u)} aria-label="Activer/désactiver" />
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {u.lastLoginAt
                        ? new Date(u.lastLoginAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
                        : 'Jamais'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditing(u)} aria-label="Modifier">
                          <Pencil className="h-4 w-4 text-[#1e4fa3]" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setDeleting(u)} aria-label="Supprimer">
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

      <UserForm user={null} open={creating} onClose={() => setCreating(false)} />
      {editing && <UserForm key={editing.id} user={editing} open onClose={() => setEditing(null)} />}

      <AlertDialog open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce compte ?</AlertDialogTitle>
            <AlertDialogDescription>
              Le compte « {deleting?.name} » ({deleting?.email}) sera définitivement supprimé.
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
