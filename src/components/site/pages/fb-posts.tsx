'use client'

// Cartes des publications Facebook (affichées uniquement si des
// publications existent — aucune invite de connexion n'est visible).
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Facebook, ExternalLink } from 'lucide-react'
import { api, parseMedia } from '@/lib/client'
import { SITE } from '@/lib/site'
import { Skeleton } from '@/components/ui/skeleton'

type FbPost = {
  id: string
  message: string | null
  createdAt: string
  permalink: string | null
  thumbnail: string | null
  mediaUrls: string | null
  videoUrl: string | null
  mediaType: string | null
}

export function useFbPosts(enabled = true) {
  return useQuery({
    queryKey: ['public', 'fb-posts'],
    queryFn: () => api.get<{ posts: FbPost[] }>('/api/posts'),
    enabled,
    staleTime: 60_000,
    refetchInterval: 120_000,
  })
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function FacebookPostCard({ post }: { post: FbPost }) {
  const [broken, setBroken] = useState(false)
  const media = parseMedia(post.mediaUrls)
  const cover = media[0] || post.thumbnail
  const showCover = Boolean(cover) && !broken
  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 card-lift">
      {showCover ? (
        <div className="zoom-media relative h-48 bg-slate-100">
          <img
            src={String(cover)}
            alt={post.message ? post.message.slice(0, 100) : 'Publication Facebook'}
            loading="lazy"
            onError={() => setBroken(true)}
            className="h-full w-full object-cover"
          />
          {post.mediaType === 'video' && (
            <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold text-white">
              Vidéo
            </span>
          )}
        </div>
      ) : (
        <div className="flex h-32 items-center justify-center bg-gradient-to-br from-[#14213d] to-[#1e4fa3]">
          <Facebook className="h-9 w-9 text-white/50" />
        </div>
      )}
      <div className="p-5">
        <p className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <Facebook className="h-3.5 w-3.5 text-[#1877f2]" />
          {formatDate(post.createdAt)}
        </p>
        {post.message && (
          <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-slate-700">{post.message}</p>
        )}
        <a
          href={post.permalink || SITE.facebook}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#1877f2] hover:underline"
        >
          Voir sur Facebook <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  )
}

export function FacebookPostsGrid({ limit = 6 }: { limit?: number }) {
  const { data, isLoading } = useFbPosts()
  if (isLoading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-72 rounded-2xl" />
        ))}
      </div>
    )
  }
  const posts = (data?.posts || []).slice(0, limit)
  if (posts.length === 0) return null
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p) => (
        <FacebookPostCard key={p.id} post={p} />
      ))}
    </div>
  )
}
