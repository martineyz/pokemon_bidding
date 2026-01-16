/**
 * Pure functions for game rules validation
 */

import type { Player, GameConfig } from '@/types/game';

/**
 * Check if a player can afford a bet amount
 */
export function canAfford(player: Player, amount: number): boolean {
  return player.money >= amount;
}

/**
 * Check if a bet amount is a valid increment from the current bid
 */
export function isValidIncrement(
  amount: number,
  increment: number,
  currentBid: number
): boolean {
  const difference = amount - currentBid;
  return difference >= increment && difference % increment === 0;
}

/**
 * Check if a player can place a bet with the given amount
 */
export function canPlaceBet(
  player: Player,
  amount: number,
  config: Pick<GameConfig, 'minimumBet' | 'betIncrement'>,
  currentBid: number
): boolean {
  // Must be able to afford it
  if (!canAfford(player, amount)) {
    return false;
  }
  
  // Must meet minimum bet requirement
  if (amount < config.minimumBet) {
    return false;
  }
  
  // Must be a valid increment from current bid
  if (currentBid > 0 && !isValidIncrement(amount, config.betIncrement, currentBid)) {
    return false;
  }
  
  // For the first bid, must be at least minimum bet
  if (currentBid === 0 && amount < config.minimumBet) {
    return false;
  }
  
  return true;
}

/**
 * Determine which player should start the batch based on batch index
 * Players alternate: batch 1 (round 1) = player 1, batch 2 (round 1) = player 2, etc.
 */
export function getStartingPlayer(batchIndex: number): 'player1' | 'player2' {
  // Batch index: 0, 1, 2, 3, ... (each round has 2 batches)
  // Player 1 starts batches at even indices (0, 2, 4, ...)
  // Player 2 starts batches at odd indices (1, 3, 5, ...)
  return batchIndex % 2 === 0 ? 'player1' : 'player2';
}
