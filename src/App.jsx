import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';
import { CatalogProvider } from './context/CatalogContext';
import Layout from './components/Layout';
import Home from './pages/Home';

const Catalog = lazy(() => import('./pages/Catalog'));
const Category = lazy(() => import('./pages/Category'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const RfqCart = lazy(() => import('./pages/RfqCart'));
const Logistics = lazy(() => import('./pages/Logistics'));
const Manufacturing = lazy(() => import('./pages/Manufacturing'));
const ProcessDashboard = lazy(() => import('./pages/ProcessDashboard'));
const Live = lazy(() => import('./pages/Live'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <CartProvider>
          <CatalogProvider>
            <BrowserRouter>
              <Suspense fallback={<div className="loading">Loading…</div>}>
                <Routes>
                  <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="catalog" element={<Catalog />} />
                    <Route path="manufacturing" element={<Manufacturing />} />
                    <Route path="process" element={<ProcessDashboard />} />
                    <Route path="live" element={<Live />} />
                    <Route path="category/:id" element={<Category />} />
                    <Route path="product/:id" element={<ProductDetail />} />
                    <Route path="rfq-cart" element={<RfqCart />} />
                    <Route path="logistics" element={<Logistics />} />
                    <Route path="logistics/:leadId" element={<Logistics />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </CatalogProvider>
        </CartProvider>
      </ToastProvider>
    </LanguageProvider>
  );
}
