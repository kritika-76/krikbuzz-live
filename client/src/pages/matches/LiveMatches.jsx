
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, MapPin, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import './Matches.css';

function LiveMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMatches = async () => {
    try {
      setError('');
      const response = await api.get('/matches');
      setMatches(response.data.matches || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load matches.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  return (
    <main className="page-container">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">MATCH CENTRE</p>
          <h1>Live Matches<span>.</span></h1>
          <p className="match-venue">
            Follow every delivery, score and match update.
          </p>
        </div>

        <button className="refresh-button" onClick={loadMatches}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="empty-state">Loading matches...</p>
      ) : error ? (
        <p className="auth-error" role="alert">{error}</p>
      ) : matches.length === 0 ? (
        <p className="empty-state">No matches available right now.</p>
      ) : (
        <div className="matches-grid">
          {matches.map((match) => (
            <Link
              to={`/matches/${match.matchId}`}
              className="match-card"
              key={match._id}
            >
              <div className="match-card-top">
                <span className="live-badge">
                  <Activity size={13} />
                  {match.status || 'Scheduled'}
                </span>
                <span className="match-venue">
                  {match.matchId}
                </span>
              </div>

              <div className="match-teams">
                <h2>
                  {match.team1?.name || match.team1?.shortName || 'Team 1'}
                </h2>
                <span>VS</span>
                <h2>
                  {match.team2?.name || match.team2?.shortName || 'Team 2'}
                </h2>
              </div>

              <div className="match-card-footer">
                <span>
                  <MapPin size={14} />
                  {match.venue || 'Venue unavailable'}
                </span>
                <strong>View Match →</strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

export default LiveMatches;
