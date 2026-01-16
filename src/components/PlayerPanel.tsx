/**
 * Player panel component displaying player info, money, and team
 */

'use client';

import Image from 'next/image';
import type { Player } from '@/types/game';

interface PlayerPanelProps {
  player: Player;
  isActive: boolean;
  playerNumber: 1 | 2;
}

export default function PlayerPanel({ player, isActive, playerNumber }: PlayerPanelProps) {
  const colorClasses = playerNumber === 1 
    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
    : 'border-red-500 bg-red-50 dark:bg-red-900/20';
  
  const activeClasses = isActive
    ? 'ring-4 ring-yellow-400 animate-pulse'
    : '';
  
  return (
    <div
      className={`flex h-full flex-col rounded-lg border-2 p-4 transition-all ${colorClasses} ${activeClasses}`}
      style={{ height: '100%', minHeight: 0 }}
    >
      <div className="mb-4 flex-shrink-0">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
          {player.name}
        </h3>
        <div className="mt-2">
          <div className="text-sm text-gray-600 dark:text-gray-400">Money</div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            ${player.money}
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <div className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          Team ({player.team.length} Pokémon)
        </div>
        {player.team.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No Pokémon collected yet
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {player.team.map((pokemon) => (
              <div
                key={pokemon.id}
                className="flex flex-col items-center rounded-lg bg-white p-2 shadow-sm transition-transform hover:scale-105 dark:bg-gray-700"
              >
                <Image
                  src={pokemon.spriteUrl}
                  alt={pokemon.name}
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
                <span className="mt-1 text-xs font-medium text-gray-700 dark:text-gray-300 text-center">
                  {pokemon.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
