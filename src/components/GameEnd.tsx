/**
 * Game end screen showing final results
 */

'use client';

import { useRouter } from 'next/navigation';
import PlayerPanel from './PlayerPanel';
import type { GameState } from '@/types/game';

interface GameEndProps {
  gameState: GameState;
}

export default function GameEnd({ gameState }: GameEndProps) {
  const router = useRouter();
  const [player1, player2] = gameState.players;
  
  const winner = player1.team.length > player2.team.length
    ? player1
    : player2.team.length > player1.team.length
    ? player2
    : player1.money > player2.money
    ? player1
    : player2;
  
  const isTie = player1.team.length === player2.team.length && player1.money === player2.money;
  
  const handleNewGame = () => {
    // Clear localStorage
    localStorage.removeItem('pokemon-bidding-game-state');
    router.push('/');
  };
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100 p-4 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-4xl space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Game Over!</h1>
          {isTie ? (
            <p className="mt-2 text-xl text-gray-600 dark:text-gray-400">It's a Tie!</p>
          ) : (
            <p className="mt-2 text-xl text-gray-600 dark:text-gray-400">
              Winner: <span className="font-bold text-yellow-600 dark:text-yellow-400">{winner.name}</span>
            </p>
          )}
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          <PlayerPanel player={player1} isActive={false} playerNumber={1} />
          <PlayerPanel player={player2} isActive={false} playerNumber={2} />
        </div>
        
        <div className="rounded-lg border-2 border-gray-300 bg-white p-6 dark:border-gray-600 dark:bg-gray-800">
          <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">Final Scores</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
              <h3 className="font-semibold text-gray-900 dark:text-white">Player 1</h3>
              <div className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <div>Pokémon Collected: <span className="font-bold">{player1.team.length}</span></div>
                <div>Money Remaining: <span className="font-bold">${player1.money}</span></div>
              </div>
            </div>
            <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
              <h3 className="font-semibold text-gray-900 dark:text-white">Player 2</h3>
              <div className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <div>Pokémon Collected: <span className="font-bold">{player2.team.length}</span></div>
                <div>Money Remaining: <span className="font-bold">${player2.money}</span></div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-center">
          <button
            onClick={handleNewGame}
            className="rounded-lg bg-indigo-600 px-8 py-3 text-lg font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            New Game
          </button>
        </div>
      </div>
    </div>
  );
}
