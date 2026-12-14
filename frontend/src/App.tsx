import { BrowserRouter, Route, Routes } from 'react-router-dom'
import PublicLayout from './components/layout/PublicLayout'
import NotFoundPage from './components/layout/NotFoundPage'
import HomePage from './features/home/pages/HomePage'
import CatalogPage from './features/catalog/pages/CatalogPage'
import ArticleDetailPage from './features/catalog/pages/ArticleDetailPage'
import RequestPage from './features/request/pages/RequestPage'
import SimulatorsPage from './features/simulators/pages/SimulatorsPage'
import LibraryPage from './features/library/pages/LibraryPage'
import ResourceDetailPage from './features/library/pages/ResourceDetailPage'
import ForumPage from './features/forum/pages/ForumPage'
import QuestionPage from './features/forum/pages/QuestionPage'
import NewQuestionPage from './features/forum/pages/NewQuestionPage'
import AccessPage from './features/access/pages/AccessPage'
import ContactPage from './features/contact/pages/ContactPage'
import AccessibilityPage from './features/contact/pages/AccessibilityPage'
import ManagementLayout from './features/management/components/ManagementLayout'
import ManagementIndexPage from './features/management/pages/ManagementIndexPage'
import MyResourcesPage from './features/management/pages/MyResourcesPage'
import KitReviewPage from './features/management/pages/KitReviewPage'
import UsersInvitationsPage from './features/management/pages/UsersInvitationsPage'
import GlobalManagementPage from './features/management/pages/GlobalManagementPage'
import ComponentsTestPage from './features/design-system/pages/ComponentsTestPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="catalogo" element={<CatalogPage />} />
          <Route path="catalogo/:id" element={<ArticleDetailPage />} />
          <Route path="mi-solicitud" element={<RequestPage />} />
          <Route path="simuladores" element={<SimulatorsPage />} />
          <Route path="biblioteca" element={<LibraryPage />} />
          <Route path="biblioteca/:id" element={<ResourceDetailPage />} />
          <Route path="foro" element={<ForumPage />} />
          <Route path="foro/nueva-pregunta" element={<NewQuestionPage />} />
          <Route path="foro/:id" element={<QuestionPage />} />
          <Route path="acceso" element={<AccessPage />} />
          <Route path="contacto" element={<ContactPage />} />
          <Route path="accesibilidad" element={<AccessibilityPage />} />
          <Route path="componentes" element={<ComponentsTestPage />} />
          <Route path="gestion" element={<ManagementLayout />}>
            <Route index element={<ManagementIndexPage />} />
            <Route path="recursos" element={<MyResourcesPage />} />
            <Route path="revision-kits" element={<KitReviewPage />} />
            <Route path="usuarios" element={<UsersInvitationsPage />} />
            <Route path="global/*" element={<GlobalManagementPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
