import type { ApiResponse, FavoriteArticle, FavoriteState } from '../types'
import { ok, request } from './http'

function favoritePath(articleId: string): string {
  return `/articles/${encodeURIComponent(articleId)}/favorite`
}

export async function listFavorites(): Promise<ApiResponse<FavoriteArticle[]>> {
  return ok(await request<FavoriteArticle[]>('GET', '/favorites'))
}

export async function getFavoriteState(articleId: string): Promise<ApiResponse<FavoriteState>> {
  return ok(await request<FavoriteState>('GET', favoritePath(articleId)))
}

export async function setFavorite(
  articleId: string,
  favorited: boolean,
): Promise<ApiResponse<FavoriteState>> {
  return ok(await request<FavoriteState>(favorited ? 'PUT' : 'DELETE', favoritePath(articleId)))
}
