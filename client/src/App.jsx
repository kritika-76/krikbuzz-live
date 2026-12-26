
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';

import Dashboard from './pages/dashboard/Dashboard';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import MatchDetails from './pages/matches/MatchDetails';
import LiveMatches from './pages/matches/LiveMatches';
import Predictions from './pages/predictions/Predictions';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-container">
        Loading Krikbuzz Live...
      </div>
    );
  }

  return (
    <Routes>
      {/* Home */}
      <Route
        path="/"
        element={
          <Navigate
            to={user ? '/dashboard' : '/login'}
            replace
          />
        }
      />

      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/matches"
            element={<LiveMatches />}
          />

          <Route
            path="/matches/:id"
            element={<MatchDetails />}
          />

          <Route
            path="/matches/:id/predictions"
            element={<Predictions />}
          />

          <Route
            path="/leaderboard"
            element={<div>Leaderboard — Coming Next</div>}
          />

          <Route
            path="/chat"
            element={<div>Live Chat — Coming Next</div>}
          />
        </Route>
      </Route>

      {/* Fallback */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;
