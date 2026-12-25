
import { processBall } from '../services/ballService.js';

let simulatorTimer = null;
let isProcessing = false;

// Generate a random cricket delivery
const generateDelivery = () => {
  const random = Math.random();

  // Generate a wide
  if (random < 0.05) {
    return {
      innings: 1,
      batsmanRuns: 0,
      extraRuns: 1,
      extraType: 'wide',
    };
  }

  // Generate a no-ball
  if (random < 0.08) {
    return {
      innings: 1,
      batsmanRuns: 0,
      extraRuns: 1,
      extraType: 'no-ball',
    };
  }

  // Generate a wicket
  if (random < 0.15) {
    return {
      innings: 1,
      batsmanRuns: 0,
      extraRuns: 0,
      isWicket: true,
      wicketType: 'bowled',
      dismissedPlayer: 'Batter',
      batsman: 'Batter',
      bowler: 'Bowler',
    };
  }

  // Generate a normal delivery
  const possibleRuns = [0, 1, 2, 3, 4, 6];
  const batsmanRuns =
    possibleRuns[Math.floor(Math.random() * possibleRuns.length)];

  return {
    innings: 1,
    batsmanRuns,
    extraRuns: 0,
    batsman: 'Batter',
    bowler: 'Bowler',
  };
};

// Start generating deliveries every 3 seconds
export const startBallSimulator = () => {
  if (simulatorTimer) {
    console.log('Ball simulator is already running.');
    return;
  }

  console.log('Ball simulator started.');

  simulatorTimer = setInterval(async () => {
    if (isProcessing) return;

    isProcessing = true;

    try {
      const delivery = generateDelivery();

      const result = await processBall('demo', delivery);

      console.log('New delivery:', result.ball.seq);
      console.log('Scoreboard:', result.scoreboard);
    } catch (error) {
      console.error('Simulator error:', error.message);
    } finally {
      isProcessing = false;
    }
  }, 3000);
};

// Stop the simulator
export const stopBallSimulator = () => {
  if (simulatorTimer) {
    clearInterval(simulatorTimer);
    simulatorTimer = null;
    console.log('Ball simulator stopped.');
  }
};
