
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getMatches } from '../../services/matchService';
import {
  submitPrediction,
  getLeaderboard,
} from '../../services/predictionService';
import Button from '../../components/ui/Button';
import './Predictions.css';

const BUCKETS = [
  { value: '0-5', label: '0–5 Runs', description: 'Low scoring over' },
  { value: '6-10', label: '6–10 Runs', description: 'Moderate scoring over' },
  { value: '11+', label: '11+ Runs', description: 'High scoring over' },
];

function Predictions() {
  const { id } = useParams();

  const [match, setMatch] = useState(null);
  const [innings, setInnings] = useState(1);
  const [over, setOver] = useState(0);
  const [bucket, setBucket] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const loadMatch = async () => {
      try {
        const response = await getMatches();
        const matches = response.matches || [];
        const selected = matches.find(
          (item) => item.matchId === id || item._id === id
        );

        if (!selected) {
          setError('Match not found.');
          return;
        }

        setMatch(selected);
      } catch {
        setError('Unable to load match details.');
      } finally {
        setLoading(false);
      }
    };

    loadMatch();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const loadLeaderboard = async () => {
      try {
        const response = await getLeaderboard(id);
        setLeaderboard(response.leaderboard || []);
      } catch (err) {
        console.error('Leaderboard loading failed:', err);
      }
    };

    loadLeaderboard();
  }, [id]);

  const handleSubmit = async () => {
    if (!bucket) {
      setError('Please select a run prediction.');
      return;
    }

    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const response = await submitPrediction(id, {
        innings,
        over,
        bucket,
      });

      setSubmitted(true);
      setMessage(
        response.message || 'Prediction submitted successfully!'
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not submit prediction.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="page-container">Loading predictions...</div>;
  }

  if (!match) {
    return <div className="page-container">{error || 'Match not found.'}</div>;
  }

  return (
    <div className="page-container predictions-page">
      <div className="predictions-heading">
        <div>
          <p className="muted">KRIKBUZZ LIVE / PREDICTIONS</p>
          <h1>Over Predictions</h1>
          <p className="muted">
            Predict the runs scored in an upcoming over.
          </p>
        </div>
        <span className="prediction-live">● MATCH CENTRE</span>
      </div>

      <section className="card prediction-match-card">
        <div>
          <span className="muted">CURRENT MATCH</span>
          <h2>
            {match.team1?.shortName || match.team1?.name || 'Team 1'}
            <span className="muted"> vs </span>
            {match.team2?.shortName || match.team2?.name || 'Team 2'}
          </h2>
          <p className="muted">{match.venue || 'Cricket Stadium'}</p>
        </div>
        <div className="prediction-match-status">
          {match.status || 'Live'}
        </div>
      </section>

      <section className="card prediction-form">
        <div className="prediction-section-heading">
          <div>
            <span className="muted">MAKE YOUR CALL</span>
            <h2>Predict the next over</h2>
          </div>
          <span className="prediction-points">Earn up to 10 points</span>
        </div>

        <div className="prediction-selectors">
          <label>
            <span>Innings</span>
            <select
              value={innings}
              onChange={(e) => {
                setInnings(Number(e.target.value));
                setSubmitted(false);
                setBucket('');
                setMessage('');
                setError('');
              }}
              disabled={submitted}
            >
              <option value={1}>1st Innings</option>
              <option value={2}>2nd Innings</option>
            </select>
          </label>

          <label>
            <span>Over number (0-based)</span>
            <input
              type="number"
              min="0"
              value={over}
              onChange={(e) => {
                setOver(Math.max(0, Number(e.target.value)));
                setSubmitted(false);
                setMessage('');
                setError('');
              }}
              disabled={submitted}
            />
          </label>
        </div>

        <h3 className="prediction-question">
          How many runs will be scored?
        </h3>

        <div className="prediction-options">
          {BUCKETS.map((option) => (
            <button
              type="button"
              key={option.value}
              className={`prediction-option ${
                bucket === option.value ? 'selected' : ''
              }`}
              onClick={() => {
                setBucket(option.value);
                setError('');
              }}
              disabled={submitted}
            >
              <strong>{option.label}</strong>
              <span>{option.description}</span>
            </button>
          ))}
        </div>

        {error && <p className="prediction-error">{error}</p>}
        {message && <p className="prediction-success">{message}</p>}

        <Button
          onClick={handleSubmit}
          disabled={submitting || submitted}
        >
          {submitting
            ? 'Submitting...'
            : submitted
              ? 'Prediction Submitted'
              : 'Submit Prediction'}
        </Button>

        <p className="prediction-note">
          Predictions are locked once the first delivery of the selected
          over begins. You can submit only once per over.
        </p>
      </section>

      <section className="card prediction-leaderboard">
        <div className="prediction-section-heading">
          <div>
            <span className="muted">TOP PLAYERS</span>
            <h2>Prediction Leaderboard</h2>
          </div>
          <span className="muted">Match rankings</span>
        </div>

        {leaderboard.length === 0 ? (
          <p className="muted prediction-empty">
            No scored predictions yet. Be the first to earn points!
          </p>
        ) : (
          <div className="leaderboard-list">
            {leaderboard.map((player, index) => (
              <div
                className="leaderboard-row"
                key={player.userId || index}
              >
                <span className="leaderboard-rank">
                  #{index + 1}
                </span>
                <div className="leaderboard-player">
                  <strong>{player.name}</strong>
                  <span className="muted">
                    {player.predictionsCount} scored predictions
                  </span>
                </div>
                <strong className="leaderboard-points">
                  {player.totalPoints} pts
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Predictions;
