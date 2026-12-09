import { Suspense, lazy } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageLoader } from "@/components/common/States";
import { useAuth } from "@/context/auth";

const Home = lazy(() => import("@/pages/Home"));
const NewsList = lazy(() => import("@/pages/NewsList"));
const ArticleDetail = lazy(() => import("@/pages/ArticleDetail"));
const Activities = lazy(() => import("@/pages/Activities"));
const EventDetail = lazy(() => import("@/pages/EventDetail"));
const Sports = lazy(() => import("@/pages/Sports"));
const Doctors = lazy(() => import("@/pages/Doctors"));
const DoctorDetail = lazy(() => import("@/pages/DoctorDetail"));
const Search = lazy(() => import("@/pages/Search"));
const Bookmarks = lazy(() => import("@/pages/Bookmarks"));
const About = lazy(() => import("@/pages/About"));
const Contact = lazy(() => import("@/pages/Contact"));
const SubmitNews = lazy(() => import("@/pages/SubmitNews"));
const Advertise = lazy(() => import("@/pages/Advertise"));
const Faq = lazy(() => import("@/pages/Faq"));
const SitemapPage = lazy(() => import("@/pages/SitemapPage"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const PrivacyPolicy = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.PrivacyPolicy })));
const Terms = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Terms })));
const Disclaimer = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Disclaimer })));
const Dmca = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Dmca })));

const AdminLayout = lazy(() => import("@/admin/AdminLayout"));
const AdminLogin = lazy(() => import("@/admin/AdminLogin"));
const Dashboard = lazy(() => import("@/admin/Dashboard"));
const ArticlesAdmin = lazy(() => import("@/admin/ArticlesAdmin"));
const ArticleEditor = lazy(() => import("@/admin/ArticleEditor"));
const DirectoryAdmin = lazy(() => import("@/admin/DirectoryAdmin"));
const CommunityAdmin = lazy(() => import("@/admin/CommunityAdmin"));
const SiteAdmin = lazy(() => import("@/admin/SiteAdmin"));

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="सत्र जाँच रहे हैं…" />;
  if (!user) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="news" element={<NewsList />} />
          <Route path="news/:slug" element={<ArticleDetail />} />
          <Route path="category/:slug" element={<NewsList />} />
          <Route path="search" element={<Search />} />
          <Route path="bookmarks" element={<Bookmarks />} />
          <Route path="activities" element={<Activities />} />
          <Route path="activities/:slug" element={<EventDetail />} />
          <Route path="sports" element={<Sports />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="doctors/:slug" element={<DoctorDetail />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="submit-news" element={<SubmitNews />} />
          <Route path="advertise" element={<Advertise />} />
          <Route path="faq" element={<Faq />} />
          <Route path="sitemap" element={<SitemapPage />} />
          <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="disclaimer" element={<Disclaimer />} />
          <Route path="dmca" element={<Dmca />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="admin/login" element={<AdminLogin />} />
        <Route
          path="admin"
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="articles" element={<ArticlesAdmin />} />
          <Route path="articles/new" element={<ArticleEditor />} />
          <Route path="articles/:id/edit" element={<ArticleEditor />} />
          <Route path="categories" element={<SiteAdmin section="categories" />} />
          <Route path="media" element={<SiteAdmin section="media" />} />
          <Route path="ads" element={<SiteAdmin section="ads" />} />
          <Route path="users" element={<SiteAdmin section="users" />} />
          <Route path="settings" element={<SiteAdmin section="settings" />} />
          <Route path="doctors" element={<DirectoryAdmin section="doctors" />} />
          <Route path="events" element={<DirectoryAdmin section="events" />} />
          <Route path="enquiries" element={<CommunityAdmin section="enquiries" />} />
          <Route path="comments" element={<CommunityAdmin section="comments" />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
