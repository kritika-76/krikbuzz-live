
import api from './api';

export const getMatches = async () => {
  const response = await api.get('/matches');
  return response.data;
};

export const getMatchBalls = async (matchId, since = 0) => {
  const response = await api.get(
    `/matches/${matchId}/balls`,
    {
      params: { since },
    }
  );

  return response.data;
};

export const startMatchSimulator = async (matchId) => {
  const response = await api.post(`/matches/${matchId}/simulate`);
  return response.data;
};
