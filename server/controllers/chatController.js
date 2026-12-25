import ChatMessage from '../models/ChatMessage.js';
import Match from '../models/Match.js';
import { moderateMessage } from '../services/moderationService.js';
import { broadcastChatMessage } from '../websocket/websocketServer.js';

// Send a chat message
export const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const { id } = req.params;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: 'Message cannot be empty',
      });
    }

    if (text.trim().length > 500) {
      return res.status(400).json({
        message: 'Message cannot exceed 500 characters',
      });
    }

    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        message: 'Match not found',
      });
    }

    // AI moderation
    const isAllowed = await moderateMessage(text.trim());

    if (!isAllowed) {
      return res.status(422).json({
        message: 'Your message was blocked by AI moderation',
      });
    }

 const message = await ChatMessage.create({
  match: match._id,
  user: req.user._id,
  text: text.trim(),
  isModerated: true,
});

    const populatedMessage = await ChatMessage.findById(message._id)
      .populate('user', 'name');


      broadcastChatMessage(id, populatedMessage);

    return res.status(201).json({
      message: 'Message sent successfully',
      data: populatedMessage,
    });
  } catch (error) {
    console.error('Send message error:', error);

    return res.status(503).json({
      message: 'Chat moderation is temporarily unavailable. Please try again.',
    });
  }
};

// Get chat messages
export const getMessages = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        message: 'Match not found',
      });
    }

const messages = await ChatMessage.find({ match: match._id })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      messages: messages.reverse(),
    });
  } catch (error) {
    console.error('Get messages error:', error);

    return res.status(500).json({
      message: 'Failed to fetch chat messages',
    });
  }
};