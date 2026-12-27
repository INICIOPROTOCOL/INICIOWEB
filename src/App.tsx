import { lazy, Suspense, useEffect, useRef } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Properties from "./pages/Properties";
import SiteBanner from "@/components/content/SiteBanner";
import SeoDefaults from "@/components/content/SeoDefaults";
import FloatingActions from "@/components/layout/FloatingActions";
import { PageErrorBoundary, PageLoader } from "@/components/layout/PageStates";
import { useForceRefresh } from "./hooks/useForceRefresh";
import { initializeMetaPixel, trackPageView } from "@/utils/metaPixel";
import { captureTrackingAttribution } from "@/utils/trackingAttribution";
import { ensureGoogleAnalytics, trackGaPageView } from "@/utils/googleAnalytics";

const Contact = lazy(() => import("./pages/Contact"));
const Nosotros = lazy(() => import("./pages/Nosotros"));
const NuestrosServicios = lazy(() => import("./pages/NuestrosServicios"));
const NotFound = lazy(() => import("./pages/NotFound"));
// El CSS del mapa solo hace falta en la ficha.
const PropertyDetail = lazy(() =>
  Promise.all([import("./pages/PropertyDetail"), import("leaflet/dist/leaflet.css")]).then(([page]) => page),
);

const AdminShell = lazy(() => import("./AdminShell"));
const AdminLayout = lazy(() => import("@/components/admin/AdminLayout"));
const ProtectedRoute = lazy(() => import("@/components/admin/ProtectedRoute"));
const Login = lazy(() => import("@/pages/admin/Login"));
const AdminHome = lazy(() => import("@/pages/admin"));
const Dashboard = lazy(() => import("@/pages/admin/Dashboard"));
const Propiedades = lazy(() => import("@/pages/admin/Propiedades"));
const Leads = lazy(() => import("@/pages/admin/Leads"));
const Contenido = lazy(() => import("@/pages/admin/Contenido"));
const TiposPropiedad = lazy(() => import("@/pages/admin/TiposPropiedad"));
const TiposOperacion = lazy(() => import("@/pages/admin/TiposOperacion"));
const Ubicaciones = lazy(() => import("@/pages/admin/Ubicaciones"));
const Caracteristicas = lazy(() => import("@/pages/admin/Caracteristicas"));

const queryClient = new QueryClient();

// Layout para páginas públicas
const PublicLayout = () => {
  // Hook para forzar actualizaciones y evitar caché
  useForceRefresh();
  
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col font-site">
      <a href="#contenido" className="sr-only z-50 rounded-control bg-white p-3 font-semibold text-brand-navy focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        Saltar al contenido
      </a>
      <SiteBanner />
      <Navbar />
      <SeoDefaults />
      <main id="contenido" className="flex min-h-screen flex-1 flex-col">
        <PageErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </PageErrorBoundary>
      </main>
      <Footer />
      <FloatingActions />
    </div>
  );
};

const MetaPixelPageView = () => {
  const location = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const isAdminRoute = location.pathname.startsWith("/admin");

    if (!isAdminRoute) {
      const initializedNow = initializeMetaPixel();
      captureTrackingAttribution();

      if (!isFirstRender.current && initializedNow) return;
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (isAdminRoute) return;
    trackPageView();
  }, [location.pathname, location.search]);

  return null;
};

const GoogleAnalyticsPageView = () => {
  const location = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      ensureGoogleAnalytics();
      return;
    }

    trackGaPageView(`${location.pathname}${location.search}`, document.title);
  }, [location.pathname, location.search]);

  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <MetaPixelPageView />
      <GoogleAnalyticsPageView />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Layout público */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/propiedades" element={<Properties />} />
            <Route path="/nuestros-servicios" element={<NuestrosServicios />} />
            <Route path="/nosotros" element={<Nosotros />} />
            <Route path="/contacto" element={<Contact />} />
            <Route path="/propiedad/:slug" element={<PropertyDetail />} />
            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Route>
          {/* Rutas CMS admin */}
          <Route element={<AdminShell />}>
            <Route path="/admin/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminHome />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="propiedades" element={<Propiedades />} />
                <Route path="leads" element={<Leads />} />
                <Route path="contenido" element={<Contenido />} />
                <Route path="tipos" element={<TiposPropiedad />} />
                <Route path="tipos-operacion" element={<TiposOperacion />} />
                <Route path="ubicaciones" element={<Ubicaciones />} />
                <Route path="caracteristicas" element={<Caracteristicas />} />
                {/* Más rutas hijas aquí */}
              </Route>
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
