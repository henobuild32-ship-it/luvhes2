// Type partagé d'une publication Facebook synchronisée
export type FbPost = {
  id: string
  message: string | null
  createdAt: string
  permalink: string | null
  postType: string | null
  mediaType: string | null
  thumbnail: string | null
  mediaUrls: string | null // JSON: string[]
  videoUrl: string | null
  syncedAt: string
}

export function parseMediaUrls(post: FbPost): string[] {
  if (!post.mediaUrls) return post.thumbnail ? [post.thumbnail] : []
  try {
    const arr = JSON.parse(post.mediaUrls) as unknown
    if (Array.isArray(arr) && arr.length > 0) {
      return arr.filter((u): u is string => typeof u === 'string' && u.length > 0)
    }
  } catch {
    // JSON invalide → fallback
  }
  return post.thumbnail ? [post.thumbnail] : []
}

export type GalleryItem = {
  key: string
  url: string
  videoUrl: string | null
  postId: string
  message: string | null
  permalink: string | null
  createdAt: string
}
