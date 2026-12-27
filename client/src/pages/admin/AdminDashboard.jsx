
import { useEffect, useState } from 'react';
import { ShieldCheck, Play, RefreshCw, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getMatches, startMatchSimulator } from '../../services/matchService';
import './AdminDashboard.css';

function AdminDashboard() {
  const { user } = useAuth();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadMatches = async () => {
    try {
      setError('');
      const response = await getMatches();
      setMatches(response.matches || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load matches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const handleStart = async (matchId) => {
    try {
      setStarting(matchId);
      setMessage('');
      setError('');

      const response = await startMatchSimulator(matchId);

      setMessage(response.message || 'Simulator start request completed.');
      await loadMatches();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to start the match simulator.'
      );
    } finally {
      setStarting('');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="page-container admin-page">
        <div className="card admin-access-denied">
          <ShieldCheck size={42} />
          <h1>Admin Access Required</h1>
          <p>Your account does not have administrator permissions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container admin-page">
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">KRIKBUZZ LIVE CONTROL</span>
          <h1>Admin Dashboard</h1>
          <p className="muted">Manage matches and simulator controls.</p>
        </div>
        <ShieldCheck size={36} />
      </div>

      <div className="admin-summary card">
        <Activity size={24} />
        <div>
          <h3>{matches.length}</h3>
          <p className="muted">Total Matches</p>
        </div>
      </div>

      {message && <div className="admin-success">{message}</div>}
      {error && <div className="admin-error" role="alert">{error}</div>}

      <section className="card admin-match-section">
        <div className="admin-section-heading">
          <h2>Match Management</h2>
          <button onClick={loadMatches} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {loading ? (
          <p className="muted">Loading matches...</p>
        ) : matches.length === 0 ? (
          <p className="muted">No matches found.</p>
        ) : (
          <div className="admin-match-list">
            {matches.map((match) => (
              <div className="admin-match-row" key={match.matchId}>
                <div>
                  <h3>
                    {match.team1?.name || 'Team 1'} vs{' '}
                    {match.team2?.name || 'Team 2'}
                  </h3>
                  <p className="muted">
                    {match.venue || 'Venue not available'}
                  </p>
                  <span className="admin-status">
                    {match.status || 'Unknown status'}
                  </span>
                </div>

                <button
                  onClick={() => handleStart(match.matchId)}
                  disabled={starting === match.matchId}
                >
                  {starting === match.matchId ? (
                    <RefreshCw size={17} />
                  ) : (
                    <Play size={17} />
                  )}
                  {starting === match.matchId ? 'Starting...' : 'Start Simulator'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
