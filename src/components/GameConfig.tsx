/**
 * Game configuration form component
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import type { GameConfig } from '@/types/game';

export default function GameConfig() {
  const router = useRouter();
  const { initializeGame } = useGame();

  const [config, setConfig] = useState<GameConfig>({
    initialBudget: 1000,
    numberOfRounds: 10,
    minimumBet: 25,
    betIncrement: 25,
    player1Name: 'Player 1',
    player2Name: 'Player 2',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof GameConfig, string>>>({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof GameConfig, string>> = {};

    if (!config.player1Name.trim()) {
      newErrors.player1Name = 'Player 1 name is required';
    }

    if (!config.player2Name.trim()) {
      newErrors.player2Name = 'Player 2 name is required';
    }

    if (config.initialBudget < 1) {
      newErrors.initialBudget = 'Initial budget must be at least 1';
    }

    if (config.numberOfRounds < 1) {
      newErrors.numberOfRounds = 'Number of rounds must be at least 1';
    }

    if (config.minimumBet < 1) {
      newErrors.minimumBet = 'Minimum bet must be at least 1';
    }

    if (config.betIncrement < 1) {
      newErrors.betIncrement = 'Bet increment must be at least 1';
    }

    if (config.betIncrement > config.initialBudget) {
      newErrors.betIncrement = 'Bet increment cannot exceed initial budget';
    }

    if (config.minimumBet > config.initialBudget) {
      newErrors.minimumBet = 'Minimum bet cannot exceed initial budget';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    initializeGame(config);
    router.push('/game');
  };

  const handleChange = (field: keyof GameConfig, value: number | string) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-800">
        <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">
          Pokémon Bidding Game
        </h1>
        <p className="mb-8 text-gray-600 dark:text-gray-400">
          Configure your game settings
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Player Names */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="player1Name"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Player 1 Name
              </label>
              <input
                id="player1Name"
                type="text"
                value={config.player1Name}
                onChange={(e) => handleChange('player1Name', e.target.value)}
                placeholder="Player 1"
                className={`mt-1 block w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${errors.player1Name
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                  }`}
              />
              {errors.player1Name && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.player1Name}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="player2Name"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Player 2 Name
              </label>
              <input
                id="player2Name"
                type="text"
                value={config.player2Name}
                onChange={(e) => handleChange('player2Name', e.target.value)}
                placeholder="Player 2"
                className={`mt-1 block w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${errors.player2Name
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                  }`}
              />
              {errors.player2Name && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.player2Name}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="initialBudget"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Initial Budget per Player
            </label>
            <input
              id="initialBudget"
              type="number"
              min="1"
              value={config.initialBudget}
              onChange={(e) => handleChange('initialBudget', parseInt(e.target.value, 10) || 0)}
              className={`mt-1 block w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${errors.initialBudget
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                }`}
            />
            {errors.initialBudget && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.initialBudget}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="numberOfRounds"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Number of Rounds
            </label>
            <input
              id="numberOfRounds"
              type="number"
              min="1"
              value={config.numberOfRounds}
              onChange={(e) => handleChange('numberOfRounds', parseInt(e.target.value, 10) || 0)}
              className={`mt-1 block w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${errors.numberOfRounds
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                }`}
            />
            {errors.numberOfRounds && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.numberOfRounds}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="minimumBet"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Minimum Bet
            </label>
            <input
              id="minimumBet"
              type="number"
              min="1"
              value={config.minimumBet}
              onChange={(e) => handleChange('minimumBet', parseInt(e.target.value, 10) || 0)}
              className={`mt-1 block w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${errors.minimumBet
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                }`}
            />
            {errors.minimumBet && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.minimumBet}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="betIncrement"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Bet Increment
            </label>
            <input
              id="betIncrement"
              type="number"
              min="1"
              value={config.betIncrement}
              onChange={(e) => handleChange('betIncrement', parseInt(e.target.value, 10) || 0)}
              className={`mt-1 block w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${errors.betIncrement
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                }`}
            />
            {errors.betIncrement && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.betIncrement}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Only multiples of this value are allowed when betting
            </p>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Start Game
          </button>
        </form>
      </div>
    </div>
  );
}
