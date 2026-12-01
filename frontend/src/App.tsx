import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorPage, PageLayout } from './layouts/PageLayout'
import { Careers, Donations, Gallery, News, NewsDetail, Partners, Projects, Services } from './pages/Pages'
import Home from './pages/Home'
import ContactLocalized from './pages/ContactLocalized'
import { AdminAuthProvider } from './admin/AdminAuth'
import AdminLogin from './pages/admin/AdminLogin'
import ProtectedAdmin from './pages/admin/ProtectedAdmin'
import AboutDynamic from './pages/AboutDynamic'
import DynamicPage from './pages/DynamicPage'
import ApartmentSales from './pages/public/ApartmentSales'
import BuildingDetail from './pages/public/BuildingDetail'
import ApartmentDetail from './pages/public/ApartmentDetail'
import { LanguageProvider } from './utils/LanguageProvider'

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="admin/login" element={<AdminAuthProvider><AdminLogin /></AdminAuthProvider>} />
          <Route path="admin" element={<AdminAuthProvider><ProtectedAdmin /></AdminAuthProvider>} />
          <Route element={<PageLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<AboutDynamic />} />
            <Route path="pages/:slug" element={<DynamicPage />} />
            <Route path="services" element={<Services />} />
            <Route path="projects" element={<Projects />} />
            <Route path="donations" element={<Donations />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="news" element={<News />} />
            <Route path="news/:slug" element={<NewsDetail />} />
            <Route path="careers" element={<Careers />} />
            <Route path="partners" element={<Partners />} />
            <Route path="contact" element={<ContactLocalized />} />
            <Route path="apartments" element={<ApartmentSales />} />
            <Route path="apartments/building/:id" element={<BuildingDetail />} />
            <Route path="apartments/unit/:id" element={<ApartmentDetail />} />
            <Route path="*" element={<ErrorPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}
