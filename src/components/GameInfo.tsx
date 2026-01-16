/**
 * Game information display (round, batch, turn, phase)
 */

'use client';

import type { GameState } from '@/types/game';

interface GameInfoProps {
  gameState: GameState;
  activePlayerId: string | null;
}

export default function GameInfo({ gameState, activePlayerId }: GameInfoProps) {
  const totalBatches = gameState.config.numberOfRounds * 2;
  const currentBatchIndex = (gameState.currentRound - 1) * 2 + (gameState.currentBatch - 1);
  const progress = ((currentBatchIndex + 1) / totalBatches) * 100;
  
  return (
    <div className="rounded-lg border-2 border-gray-300 bg-gradient-to-r from-indigo-50 to-purple-50 p-4 dark:border-gray-600 dark:from-gray-800 dark:to-gray-800">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-6">
          <div>
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Round</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {gameState.currentRound} / {gameState.config.numberOfRounds}
            </div>
          </div>
          
          <div>
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Batch</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {gameState.currentBatch} / 2
            </div>
          </div>
          
          <div>
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Phase</div>
            <div className="text-xl font-semibold capitalize text-indigo-600 dark:text-indigo-400">
              {gameState.phase.replace('-', ' ')}
            </div>
          </div>
          
          {activePlayerId && (
            <div>
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Turn</div>
              <div className="text-xl font-semibold text-yellow-600 dark:text-yellow-400">
                {activePlayerId === 'player1' ? 'Player 1' : 'Player 2'}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-[200px]">
          <div className="mb-1 flex justify-between text-xs text-gray-600 dark:text-gray-400">
            <span>Progress</span>
            <span>{currentBatchIndex + 1} / {totalBatches}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
