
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
import Chat from './pages/chat/Chat';
import Leaderboard from './pages/leaderboard/Leaderboard';
import AdminDashboard from './pages/admin/AdminDashboard';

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
      <Route
        path="/"
        element={
          <Navigate to={user ? '/dashboard' : '/login'} replace />
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/matches" element={<LiveMatches />} />
          <Route path="/matches/:id" element={<MatchDetails />} />
          <Route path="/matches/:id/predictions" element={<Predictions />} />
          <Route
            path="/leaderboard"
            element={<Leaderboard />}
          />         
           <Route path="/chat" element={<Chat />} />
           <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
