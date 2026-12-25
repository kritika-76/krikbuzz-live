
import Match from '../models/Match.js';

// Create the demo match if it does not already exist
export const createDemoMatch = async () => {
  let match = await Match.findOne({ matchId: 'demo' });

  if (match) {
    console.log('Demo match already exists.');
    return match;
  }

  match = await Match.create({
    matchId: 'demo',

    team1: {
      name: 'India',
      shortName: 'IND',
    },

    team2: {
      name: 'Australia',
      shortName: 'AUS',
    },

    venue: 'Nagpur Cricket Stadium',
    status: 'live',
    currentInnings: 1,

    toss: {
      winner: 'India',
      decision: 'bat',
    },

    startTime: new Date(),
  });

  console.log('Demo match created successfully.');

  return match;
};
