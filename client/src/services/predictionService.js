
import api from './api';

export const submitPrediction = async (matchId, predictionData) => {
  const response = await api.post(
    `/matches/${matchId}/predictions`,
    predictionData
  );

  return response.data;
};

export const getLeaderboard = async (matchId) => {
  const response = await api.get(
    `/matches/${matchId}/leaderboard`
  );

  return response.data;
};


export const getGlobalLeaderboard = async () => {
  const response = await api.get('/matches/leaderboard/global');
  return response.data;
};
