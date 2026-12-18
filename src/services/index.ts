// 请求层与 Mock API 统一出口，业务代码从 '../../../services' 导入。
export { ApiError, getErrorMessage, USE_MOCK } from './http'
export {
  getArticleList,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  publishArticle,
  unpublishArticle,
  getArticlesByCategory,
  getArticlesByTag,
} from './articles'
export type { ArticleListParams, CreateArticlePayload, UpdateArticlePayload } from './articles'
export {
  listCategories,
  listTags,
  createCategory,
  updateCategory,
  deleteCategory,
  createTag,
  updateTag,
  deleteTag,
} from './taxonomy'
export type { CategoryInput, TagInput } from './taxonomy'
export { listComments, createComment, getLikeState, toggleLike } from './comments'
export { listFavorites, getFavoriteState, setFavorite } from './favorites'
export type { CreateCommentPayload } from './comments'
export { login, logout, getCurrentUser } from './auth'
export type { LoginPayload } from './auth'
