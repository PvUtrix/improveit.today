import { lazy, Suspense } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProblemDetail from './pages/ProblemDetail';
import Header from './components/Header';
import { pilot } from './lib/features';

const MapView = import.meta.env.VITE_MAPBOX_TOKEN
  ? lazy(() => import('./pages/MapView'))
  : lazy(() => import('./pages/CommunityMap'));
const ReportProblem = lazy(() => import('./pages/ReportProblem'));
const GlobeView = lazy(() => import('./pages/GlobeView'));
const AuthorityDashboard = lazy(() => import('./pages/AuthorityDashboard'));

function App() {
  return (
    <div className="app">
      <Header />
      <Suspense fallback={<div className="detail-page">Loading…</div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/problem/:id" element={<ProblemDetail />} />
          <Route path="/report" element={<ReportProblem />} />
          {!pilot && <Route path="/globe" element={<GlobeView />} />}
          {!pilot && <Route path="/dashboard" element={<AuthorityDashboard />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
