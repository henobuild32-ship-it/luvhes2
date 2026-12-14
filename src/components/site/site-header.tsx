'use client'

import { useEffect, useState } from 'react'
import { Menu, HeartHandshake, Phone, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { SITE, waLink } from '@/lib/site'
import { navigate, useRoute } from '@/lib/router'

type LinkDef = { label: string; path: string; children?: { label: string; path: string }[] }

const LINKS: LinkDef[] = [
  { label: 'Accueil', path: '/' },
  { label: 'À propos', path: '/a-propos' },
  {
    label: 'Nos actions',
    path: '/domaines',
    children: [
      { label: 'Domaines d’intervention', path: '/domaines' },
      { label: 'Projets', path: '/projets' },
      { label: 'Activités', path: '/activites' },
      { label: 'Galerie', path: '/galerie' },
    ],
  },
  { label: 'Actualités', path: '/actualites' },
  {
    label: 'Participer',
    path: '/faire-un-don',
    children: [
      { label: 'Faire un don', path: '/faire-un-don' },
      { label: 'Devenir bénévole', path: '/benevolat' },
      { label: 'Partenaires', path: '/partenaires' },
    ],
  },
  { label: 'Contact', path: '/contact' },
]

export default function SiteHeader() {
  const { path } = useRoute()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const isHome = path === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const solid = scrolled || !isHome

  const go = (p: string) => {
    setOpen(false)
    navigate(p)
  }
  const isActive = (l: LinkDef) =>
    l.path === path || (l.children?.some((c) => c.path === path) ?? false) ||
    (l.path === '/domaines' && ['/domaines', '/projets', '/activites', '/galerie'].includes(path)) ||
    (l.path === '/faire-un-don' && ['/faire-un-don', '/benevolat', '/partenaires'].includes(path))

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solid ? 'bg-white/95 shadow-md backdrop-blur' : 'bg-gradient-to-b from-black/45 to-transparent'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 sm:h-20 items-center justify-between gap-3">
          {/* Logo + nom */}
          <button
            onClick={() => go('/')}
            className="flex items-center gap-2.5 min-w-0 text-left"
            aria-label="Aller à l’accueil"
          >
            <img
              src="/images/logo-luvhes.jpg"
              alt="Logo ONGD LUVHES FAMILLE ESENGO"
              className="h-11 w-11 sm:h-12 sm:w-12 rounded-full object-cover ring-2 shadow ring-amber-400/70"
            />
            <span className="min-w-0">
              <span
                className={`block font-extrabold leading-tight truncate text-sm sm:text-base ${
                  solid ? 'text-[#14213d]' : 'text-white'
                }`}
              >
                ONGD LUVHES
              </span>
              <span
                className={`block text-[11px] sm:text-xs font-medium truncate ${
                  solid ? 'text-[#c8102e]' : 'text-amber-300'
                }`}
              >
                FAMILLE ESENGO
              </span>
            </span>
          </button>

          {/* Navigation desktop */}
          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Navigation principale">
            {LINKS.map((l) =>
              l.children ? (
                <div key={l.label} className="relative group">
                  <button
                    onClick={() => go(l.path)}
                    className={`flex items-center gap-1 px-3 py-2 rounded-full text-sm font-semibold transition-colors ${
                      isActive(l)
                        ? 'text-[#c8102e] bg-red-50'
                        : solid
                          ? 'text-[#14213d] hover:bg-red-50 hover:text-[#c8102e]'
                          : 'text-white/90 hover:bg-white/15 hover:text-white'
                    }`}
                    aria-haspopup="true"
                  >
                    {l.label}
                    <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
                  </button>
                  <div className="invisible absolute right-0 top-full z-50 w-60 pt-2 opacity-0 translate-y-1 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0">
                    <div className="rounded-xl bg-white p-2 shadow-xl ring-1 ring-slate-100">
                      {l.children.map((c) => (
                        <button
                          key={c.path}
                          onClick={() => go(c.path)}
                          className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                            path === c.path
                              ? 'bg-red-50 text-[#c8102e]'
                              : 'text-[#14213d] hover:bg-slate-50 hover:text-[#c8102e]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  key={l.path}
                  onClick={() => go(l.path)}
                  className={`px-3 py-2 rounded-full text-sm font-semibold transition-colors ${
                    path === l.path
                      ? 'text-[#c8102e] bg-red-50'
                      : solid
                        ? 'text-[#14213d] hover:bg-red-50 hover:text-[#c8102e]'
                        : 'text-white/90 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ),
            )}
            <Button
              onClick={() => go('/faire-un-don')}
              className="ml-2 rounded-full bg-[#c8102e] hover:bg-[#a50d26] text-white shadow-lg"
            >
              <HeartHandshake className="mr-1.5 h-4 w-4" />
              Faire un don
            </Button>
          </nav>

          {/* Menu mobile */}
          <div className="lg:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Ouvrir le menu"
                  className={solid ? 'text-[#14213d]' : 'text-white hover:bg-white/15'}
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 bg-white overflow-y-auto nice-scroll">
                <SheetHeader className="border-b">
                  <SheetTitle className="flex items-center gap-2 text-[#14213d]">
                    <img
                      src="/images/logo-luvhes.jpg"
                      alt="Logo LUVHES"
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <span className="text-sm">ONGD LUVHES FAMILLE ESENGO</span>
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-4 flex flex-col gap-1 px-4 pb-8" aria-label="Navigation mobile">
                  {LINKS.map((l) => (
                    <div key={l.label}>
                      <button
                        onClick={() => go(l.path)}
                        className={`w-full text-left px-3 py-3 rounded-lg text-sm font-bold transition-colors ${
                          isActive(l)
                            ? 'bg-red-50 text-[#c8102e]'
                            : 'text-[#14213d] hover:bg-slate-50'
                        }`}
                      >
                        {l.label}
                      </button>
                      {l.children && (
                        <div className="ml-3 border-l border-slate-100 pl-2">
                          {l.children.map((c) => (
                            <button
                              key={c.path}
                              onClick={() => go(c.path)}
                              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                                path === c.path
                                  ? 'text-[#c8102e] font-bold'
                                  : 'text-slate-600 font-medium hover:text-[#c8102e] hover:bg-slate-50'
                              }`}
                            >
                              {c.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="mt-3 space-y-2 border-t pt-4">
                    {SITE.whatsapp.map((n) => (
                      <a
                        key={n}
                        href={waLink(n)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-green-50 text-sm font-semibold text-green-700 hover:bg-green-100"
                      >
                        <Phone className="h-4 w-4" /> WhatsApp {n}
                      </a>
                    ))}
                    <Button
                      onClick={() => go('/faire-un-don')}
                      className="w-full rounded-full bg-[#c8102e] hover:bg-[#a50d26]"
                    >
                      <HeartHandshake className="mr-1.5 h-4 w-4" /> Faire un don
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
