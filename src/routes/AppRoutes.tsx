/**
 * Route table.
 *
 * Every page except the homepage is a lazily loaded chunk, so the first visit
 * downloads only what the landing composition needs. The homepage is imported
 * eagerly because it is the LCP route — splitting it would add a round trip
 * before the first photograph.
 */

import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RootLayout } from '../components/layout/RootLayout';
import Home from '../pages/Home';

const Work = lazy(() => import('../pages/Work'));
const About = lazy(() => import('../pages/About'));
const Contact = lazy(() => import('../pages/Contact'));
const Privacy = lazy(() => import('../pages/Privacy'));
const NotFound = lazy(() => import('../pages/NotFound'));

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="work" element={<Work />} />
        {/*
          Collections were removed: the portfolio is one sequence now. The old
          per-collection URLs were published and are in the live sitemap, so
          they redirect rather than 404. `replace` keeps them out of history.
        */}
        <Route path="work/:slug" element={<Navigate to="/work" replace />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
