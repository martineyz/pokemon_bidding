/**
 * Bidding controls and current bid display
 */

'use client';

import { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { canPlaceBet } from '@/lib/gameRules';
import type { Player } from '@/types/game';

interface BiddingPanelProps {
  currentBid: number;
  lastBidderId: string | null;
  activePlayer: Player;
  minBet: number;
  betIncrement: number;
  showPass?: boolean;
  onPass?: () => void;
}

export default function BiddingPanel({
  currentBid,
  lastBidderId,
  activePlayer,
  minBet,
  betIncrement,
  showPass = false,
  onPass,
}: BiddingPanelProps) {
  const { gameState, handleBet, handleGiveUp } = useGame();
  const [betAmount, setBetAmount] = useState(currentBid + betIncrement);
  const [error, setError] = useState<string | null>(null);

  const isActiveBidder = lastBidderId !== activePlayer.id;

  useEffect(() => {
    // Update bet amount when current bid changes
    if (currentBid > 0) {
      setBetAmount(currentBid + betIncrement);
    } else {
      setBetAmount(minBet);
    }
  }, [currentBid, betIncrement, minBet]);

  const handleBetChange = (value: number) => {
    setBetAmount(value);
    setError(null);
  };

  const handlePlaceBet = () => {
    setError(null);

    // Validate bet
    if (!canPlaceBet(activePlayer, betAmount, { minimumBet: minBet, betIncrement }, currentBid)) {
      if (activePlayer.money < betAmount) {
        setError('Insufficient funds');
      } else if (betAmount < minBet) {
        setError(`Minimum bet is $${minBet}`);
      } else if (currentBid > 0 && (betAmount - currentBid) % betIncrement !== 0) {
        setError(`Bet must be incremented by $${betIncrement}`);
      } else if (betAmount <= currentBid) {
        setError(`Bet must be higher than current bid of $${currentBid}`);
      }
      return;
    }

    handleBet(activePlayer.id, betAmount);
  };

  const handleGiveUpClick = () => {
    handleGiveUp(activePlayer.id);
  };

  const suggestedBets = [
    currentBid + betIncrement,
    currentBid + betIncrement * 2,
    currentBid + betIncrement * 5,
  ].filter((bet) => bet <= activePlayer.money && bet > currentBid);

  return (
    <div className="rounded-lg border-2 border-gray-300 bg-white p-3 shadow-lg dark:border-gray-600 dark:bg-gray-800 lg:p-6">
      <div className="mb-2 lg:mb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white lg:text-xl">
          Bidding
        </h3>
        <div className="mt-1 text-xl font-bold text-indigo-600 dark:text-indigo-400 lg:mt-2 lg:text-2xl">
          Current Bid: ${currentBid || 0}
        </div>
        {lastBidderId && (
          <div className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Last bid by: {gameState.players.find((p) => p.id === lastBidderId)?.name || lastBidderId}
          </div>
        )}
      </div>

      {isActiveBidder ? (
        <div className="space-y-3 lg:space-y-4">
          <div>
            <label
              htmlFor="betAmount"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Your Bet
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="betAmount"
                type="number"
                min={currentBid + betIncrement}
                max={activePlayer.money}
                step={betIncrement}
                value={betAmount}
                onChange={(e) => handleBetChange(parseInt(e.target.value, 10) || 0)}
                className={`block flex-1 rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${error
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                  }`}
              />
            </div>
            {error && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
            {suggestedBets.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {suggestedBets.map((bet) => (
                  <button
                    key={bet}
                    onClick={() => handleBetChange(bet)}
                    className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-1 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                  >
                    ${bet}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handlePlaceBet}
              disabled={betAmount > activePlayer.money || betAmount <= currentBid}
              className="flex-1 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              Place Bet
            </button>
            <button
              onClick={handleGiveUpClick}
              disabled={currentBid === 0}
              className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              Give Up
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">
            Waiting for your opponent to place a bet...
          </p>
        </div>
      )}

      {showPass && onPass && isActiveBidder && (
        <div className="mt-4 border-t border-gray-300 pt-4 dark:border-gray-600">
          <button
            onClick={onPass}
            className="w-full rounded-lg bg-gray-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Pass
          </button>
        </div>
      )}
    </div>
  );
}
