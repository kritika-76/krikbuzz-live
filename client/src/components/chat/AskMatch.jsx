
import { useState } from 'react';
import { askMatchQuestion } from '../../services/askService';
import { Bot, Send, LoaderCircle, Sparkles } from 'lucide-react';
import './AskMatch.css';

function AskMatch({ matchId }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    setLoading(true);
    setError('');
    setAnswer('');

    try {
      const result = await askMatchQuestion(
        matchId,
        question.trim()
      );

      setAnswer(
        result.answer ||
        result.response ||
        result.message ||
        'No answer was returned.'
      );

      setQuestion('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to get an answer. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ask-match card">
      <div className="ask-match-heading">
        <div className="ask-match-icon">
          <Bot size={22} />
        </div>

        <div>
          <h2>Ask the Match</h2>
          <p className="muted">
            Your AI-powered cricket assistant
          </p>
        </div>

        <Sparkles className="ask-match-sparkle" size={20} />
      </div>

      <form onSubmit={handleAsk} className="ask-match-form">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about the match, score or performance..."
          maxLength={500}
          disabled={loading || !matchId}
          aria-label="Ask a question about the match"
        />

        <button
          type="submit"
          disabled={loading || !question.trim() || !matchId}
        >
          {loading ? (
            <LoaderCircle className="ask-match-spinner" size={18} />
          ) : (
            <Send size={18} />
          )}
          Ask
        </button>
      </form>

      {error && (
        <div className="ask-match-error" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <p className="ask-match-loading">
          Analyzing match information...
        </p>
      )}

      {answer && (
        <div className="ask-match-answer">
          <div className="ask-match-answer-title">
            <Bot size={18} />
            <strong>AI Match Assistant</strong>
          </div>
          <p>{answer}</p>
        </div>
      )}
    </section>
  );
}

export default AskMatch;
