
import api from './api';

export const getChatMessages = async (matchId) => {
  const response = await api.get(`/matches/${matchId}/chat`);
  return response.data;
};

export const sendChatMessage = async (matchId, text) => {
  const response = await api.post(
    `/matches/${matchId}/chat`,
    { text }
  );

  return response.data;
};
