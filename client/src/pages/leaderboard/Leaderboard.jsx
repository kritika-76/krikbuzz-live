
import { useEffect, useState } from 'react';
import {
  Trophy,
  Medal,
  RefreshCw,
  Users,
  Target,
  Globe,
} from 'lucide-react';

import {
  getLeaderboard,
  getGlobalLeaderboard,
} from '../../services/predictionService';

import { getMatches } from '../../services/matchService';
import './Leaderboard.css';

function Leaderboard() {
  const [activeTab, setActiveTab] = useState('global');
  const [matches, setMatches] = useState([]);
  const [matchId, setMatchId] = useState('');
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadMatches = async () => {
      try {
        const response = await getMatches();
        const list = response.matches || [];

        setMatches(list);

        if (list.length > 0) {
          setMatchId(list[0].matchId);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load matches.'
        );
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (activeTab === 'match' && !matchId) return;

      try {
        setLoading(true);
        setError('');

        const response =
          activeTab === 'global'
            ? await getGlobalLeaderboard()
            : await getLeaderboard(matchId);

        setPlayers(response.leaderboard || []);
      } catch (err) {
        setPlayers([]);
        setError(
          err.response?.data?.message ||
          'Unable to load leaderboard.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [activeTab, matchId]);

  const getRankIcon = (index) => {
    if (index === 0) return <Trophy size={20} />;
    if (index === 1) return <Medal size={20} />;
    if (index === 2) return <Medal size={20} />;
    return `#${index + 1}`;
  };

  return (
    <div className="page-container leaderboard-page">
      <div className="leaderboard-heading">
        <div>
          <span className="leaderboard-eyebrow">
            KRIKBUZZ LIVE COMPETITION
          </span>
          <h1>Leaderboard</h1>
          <p className="muted">
            See who's leading the prediction game.
          </p>
        </div>

        <div className="leaderboard-heading-icon">
          <Trophy size={32} />
        </div>
      </div>

      <section className="card leaderboard-card">
        <div className="leaderboard-tabs">
          <button
            className={activeTab === 'global' ? 'active' : ''}
            onClick={() => setActiveTab('global')}
          >
            <Globe size={17} />
            Global Rankings
          </button>

          <button
            className={activeTab === 'match' ? 'active' : ''}
            onClick={() => setActiveTab('match')}
          >
            <Target size={17} />
            Match Rankings
          </button>
        </div>

        <div className="leaderboard-toolbar">
          <div>
            <h2>
              {activeTab === 'global'
                ? 'Overall Rankings'
                : 'Match Rankings'}
            </h2>

            <p className="muted">
              {activeTab === 'global'
                ? 'Points accumulated across all matches.'
                : 'Rankings based on scored predictions.'}
            </p>
          </div>

          {activeTab === 'match' && (
            <select
              value={matchId}
              onChange={(e) => setMatchId(e.target.value)}
              aria-label="Select match"
              disabled={!matches.length}
            >
              {matches.map((match) => (
                <option
                  key={match.matchId}
                  value={match.matchId}
                >
                  {match.team1?.name || 'Team 1'} vs{' '}
                  {match.team2?.name || 'Team 2'}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="leaderboard-summary">
          <div>
            <Users size={20} />
            <span>{players.length} Players</span>
          </div>

          <div>
            <Trophy size={20} />
            <span>
              {activeTab === 'global'
                ? 'Global Competition'
                : 'Match Competition'}
            </span>
          </div>
        </div>

        {error && (
          <div className="leaderboard-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="leaderboard-state">
            <RefreshCw className="leaderboard-spinner" />
            <p>Loading leaderboard...</p>
          </div>
        ) : !error && players.length === 0 ? (
          <div className="leaderboard-state">
            <Trophy size={34} />
            <h3>No rankings yet</h3>
            <p>
              Player rankings will appear after predictions
              have been scored.
            </p>
          </div>
        ) : !error ? (
          <div className="leaderboard-table">
            <div className="leaderboard-table-header">
              <span>Rank</span>
              <span>Player</span>
              {activeTab === 'global' && <span>Matches</span>}
              {activeTab === 'match' && <span>Predictions</span>}
              <span>Points</span>
            </div>

            {players.map((player, index) => (
              <div
                className={`leaderboard-row ${
                  index < 3 ? `rank-${index + 1}` : ''
                }`}
                key={player.userId || index}
              >
                <div className="leaderboard-rank">
                  {getRankIcon(index)}
                </div>

                <div className="leaderboard-player">
                  <div className="leaderboard-avatar">
                    {(player.name || 'P')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <strong>{player.name || 'Player'}</strong>
                </div>

                <span className="leaderboard-predictions">
                  {activeTab === 'global'
                    ? player.matchesPlayed
                    : player.predictionsCount}
                </span>

                <strong className="leaderboard-points">
                  {player.totalPoints} pts
                </strong>
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default Leaderboard;
