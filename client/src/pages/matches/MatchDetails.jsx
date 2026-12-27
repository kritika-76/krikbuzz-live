
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Activity, ArrowLeft, RefreshCw, Target } from 'lucide-react';
import api from '../../services/api';
import AskMatch from '../../components/chat/AskMatch';
import './Matches.css';

function MatchDetails() {
  const { id } = useParams();

  const [match, setMatch] = useState(null);
  const [scoreboard, setScoreboard] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadMatch = async () => {
      try {
        setError('');

        const response = await api.get('/matches');
        const matches = response.data.matches || [];

        const selectedMatch = matches.find((item) => {
          const mongoId = String(item._id || item.id || '');
          const matchId = String(item.matchId || '');

          return mongoId === String(id) || matchId === String(id);
        });

        if (!selectedMatch) {
          throw new Error('Match not found.');
        }

        const matchKey = selectedMatch.matchId;

        const ballResponse = await api.get(
          `/matches/${matchKey}/balls`
        );

        if (!active) return;

        setMatch(selectedMatch);
        setScoreboard(ballResponse.data.scoreboard);
        setBalls(ballResponse.data.balls || []);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            'Unable to load match details.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMatch();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!match?.matchId) return;

    const protocol =
      window.location.protocol === 'https:' ? 'wss:' : 'ws:';

    const socket = new WebSocket(
      `${protocol}//${window.location.host}/ws?matchId=${encodeURIComponent(
        match.matchId
      )}&since=${scoreboard?.lastSeq || 0}`
    );

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type !== 'ball') return;

      setBalls((previous) => {
        const existingIndex = previous.findIndex(
          (ball) => ball.seq === data.seq
        );

        if (existingIndex !== -1) {
          return previous.map((ball) =>
            ball.seq === data.seq ? { ...ball, ...data } : ball
          );
        }

        return [...previous, data].sort(
          (a, b) => a.seq - b.seq
        );
      });

      setScoreboard((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          runs: data.scoreboard?.runs ?? previous.runs,
          wickets: data.scoreboard?.wickets ?? previous.wickets,
          overs: data.scoreboard?.overs ?? previous.overs,
          runRate: data.scoreboard?.runRate ?? previous.runRate,
        };
      });
    };

    return () => socket.close();
}, [match?.matchId]);
  useEffect(() => {
  if (!match?.matchId) return;

  let active = true;

  const refreshScore = async () => {
    try {
      const response = await api.get(
        `/matches/${match.matchId}/balls`
      );

      if (!active) return;

      setScoreboard(response.data.scoreboard);
      setBalls(response.data.balls || []);
    } catch (error) {
      console.error('Score refresh failed:', error);
    }
  };

  refreshScore();

  const interval = setInterval(refreshScore, 2000);

  return () => {
    active = false;
    clearInterval(interval);
  };
}, [match?.matchId]);

  if (loading) {
    return (
      <div className="page-container">
        Loading match...
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <p>{error}</p>
        <Link to="/matches">Back to matches</Link>
      </div>
    );
  }

  const team1 =
    match?.team1?.shortName || match?.team1?.name || 'Team 1';

  const team2 =
    match?.team2?.shortName || match?.team2?.name || 'Team 2';

  return (
    <main className="page-container match-details">
      <Link to="/matches" className="back-link">
        <ArrowLeft size={17} />
        Back to matches
      </Link>

      <div className="match-heading">
        <div>
          <p className="section-eyebrow">MATCH CENTRE</p>
          <h1>
            {team1} <span>vs</span> {team2}
          </h1>
          <p className="match-venue">
            {match.venue || 'Venue unavailable'}
          </p>
        </div>

        <span className="live-badge">
          <Activity size={14} />
          {match.status || 'Match'}
        </span>
      </div>

      <section className="scoreboard-panel">
        <p className="section-eyebrow">LIVE SCORE</p>

        <div className="score-main">
          <h2>
            {scoreboard?.runs ?? 0}/
            {scoreboard?.wickets ?? 0}
          </h2>
          <span>{scoreboard?.overs ?? '0.0'} Overs</span>
        </div>

        <div className="score-stats">
          <div>
            <span>Run Rate</span>
            <strong>
              {Number(scoreboard?.runRate ?? 0).toFixed(2)}
            </strong>
          </div>

          <div>
            <span>Innings</span>
            <strong>
              {scoreboard?.innings ?? match.currentInnings ?? 1}
            </strong>
          </div>

          <div>
            <span>Deliveries</span>
            <strong>{balls.length}</strong>
          </div>
        </div>
      </section>

      {/* Predictions navigation */}
      <section className="prediction-navigation">
        <div>
          <Target size={22} />
          <div>
            <h3>Predict the next over</h3>
            <p>Make your prediction and earn points.</p>
          </div>
        </div>

        <Link
          to={`/matches/${match.matchId}/predictions`}
          className="prediction-navigation-button"
        >
          Make a Prediction
        </Link>
      </section>
      <AskMatch matchId={match.matchId} />

      <section className="commentary-section">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">BALL BY BALL</p>
            <h2>Live Commentary</h2>
          </div>
          <RefreshCw size={18} />
        </div>

        {balls.length === 0 ? (
          <p className="empty-state">
            No deliveries available yet.
          </p>
        ) : (
          <div className="delivery-list">
            {[...balls].reverse().map((ball) => (
              <article
                className="delivery-card"
                key={ball.seq}
              >
                <span className="delivery-number">
                  {ball.over}.{ball.ball}
                </span>

                <div>
                  <strong>
                    {ball.isWicket
                      ? 'WICKET'
                      : ball.extraType
                        ? ball.extraType.toUpperCase()
                        : `${ball.totalRuns} RUN${
                            ball.totalRuns === 1 ? '' : 'S'
                          }`}
                  </strong>

                  <p>
                    {ball.commentary ||
                      'Commentary unavailable.'}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default MatchDetails;
