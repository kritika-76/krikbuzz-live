
import { useEffect, useState } from 'react';
import { Activity, Trophy, RefreshCw } from 'lucide-react';
import { getMatches, getMatchBalls } from '../../services/matchService';
import './Dashboard.css';

function Dashboard() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    try {
      setError('');

      const response = await getMatches();
      const matchList = response.matches || [];

      const matchesWithScores = await Promise.all(
        matchList.map(async (match) => {
          try {
            const scoreResponse = await getMatchBalls(match.matchId);

            return {
              ...match,
              scoreboard: scoreResponse.scoreboard,
            };
          } catch {
            return {
              ...match,
              scoreboard: null,
            };
          }
        })
      );

      setMatches(matchesWithScores);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load matches. Please check your connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const liveMatches = matches.filter(
    (match) => match.status === 'live'
  );

  return (
    <div className="dashboard">
      <section className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">YOUR CRICKET HUB</p>
          <h1>Dashboard<span>.</span></h1>
          <p className="dashboard-description">
            Follow the action. Stay ahead of every ball.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={loadDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <section className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon red">
            <Activity size={21} />
          </div>
          <div>
            <p>Total Matches</p>
            <h2>{loading ? '—' : matches.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon lime">
            <Activity size={21} />
          </div>
          <div>
            <p>Live Matches</p>
            <h2>{loading ? '—' : liveMatches.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon trophy">
            <Trophy size={21} />
          </div>
          <div>
            <p>Completed Matches</p>
            <h2>
              {loading
                ? '—'
                : matches.filter((match) => match.status === 'completed').length}
            </h2>
          </div>
        </div>
      </section>

      <section className="matches-section">
        <div className="section-heading">
          <div>
            <p className="dashboard-eyebrow">MATCH CENTRE</p>
            <h2>All Matches</h2>
          </div>
          <span className="match-count">
            {matches.length} MATCHES
          </span>
        </div>

        {loading && (
          <div className="dashboard-message">
            Loading match data...
          </div>
        )}

        {!loading && error && (
          <div className="dashboard-message error-message">
            <p>{error}</p>
            <button onClick={loadDashboard}>Try again</button>
          </div>
        )}

        {!loading && !error && matches.length === 0 && (
          <div className="dashboard-message">
            No matches are available yet.
          </div>
        )}

        {!loading && !error && matches.length > 0 && (
          <div className="match-grid">
            {matches.map((match) => (
              <article className="match-card" key={match.matchId}>
                <div className="match-card-top">
                  <span className={`match-status ${match.status}`}>
                    {match.status === 'live' ? '● LIVE' : match.status}
                  </span>
                  <span className="match-venue">
                    {match.venue || 'Venue unavailable'}
                  </span>
                </div>

                <div className="team-row">
                  <div className="team-name">
                    {match.team1?.shortName || match.team1?.name || 'Team 1'}
                  </div>
                  <span className="team-label">TEAM 1</span>
                </div>

                <div className="team-row">
                  <div className="team-name">
                    {match.team2?.shortName || match.team2?.name || 'Team 2'}
                  </div>
                  <span className="team-label">TEAM 2</span>
                </div>

                <div className="match-score">
                  {match.scoreboard ? (
                    <>
                      <strong>
                        {match.scoreboard.runs}/{match.scoreboard.wickets}
                      </strong>
                      <span>
                        Overs: {match.scoreboard.overs}
                      </span>
                      <span>
                        Run Rate: {Number(match.scoreboard.runRate || 0).toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span>Score not available</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
