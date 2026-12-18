import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import AdminLayout from '../layouts/AdminLayout'
import NotFoundPage from '../layouts/NotFoundPage'
import HomePage from '../features/reading/pages/HomePage'
import ArticleDetailPage from '../features/reading/pages/ArticleDetailPage'
import LoginPage from '../features/editor/pages/LoginPage'
import AdminArticlesPage from '../features/editor/pages/AdminArticlesPage'
import AdminEditorPage from '../features/editor/pages/AdminEditorPage'
import RequireAuthor from '../features/editor/components/RequireAuthor'
import CategoriesPage from '../features/discovery/pages/CategoriesPage'
import TagsPage from '../features/discovery/pages/TagsPage'
import ArchivesPage from '../features/discovery/pages/ArchivesPage'
import SearchPage from '../features/discovery/pages/SearchPage'
import AdminTaxonomyPage from '../features/discovery/pages/AdminTaxonomyPage'
import AboutPage from '../features/interaction/pages/AboutPage'
import FavoritesPage from '../features/interaction/pages/FavoritesPage'

export function AppRouter() {
  const Router = import.meta.env.MODE === 'pages' ? HashRouter : BrowserRouter
  return (
    <Router>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="articles/:id" element={<ArticleDetailPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="tags" element={<TagsPage />} />
          <Route path="archives" element={<ArchivesPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="login" element={<LoginPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <RequireAuthor>
              <AdminLayout />
            </RequireAuthor>
          }
        >
          <Route index element={<Navigate to="articles" replace />} />
          <Route path="articles" element={<AdminArticlesPage />} />
          {/* 可选参数合并为一条路由：新建文章自动保存后从 /admin/editor 变为 /admin/editor/:id 时组件不卸载，表单不丢失 */}
          <Route path="editor/:id?" element={<AdminEditorPage />} />
          <Route path="taxonomy" element={<AdminTaxonomyPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  )
}
