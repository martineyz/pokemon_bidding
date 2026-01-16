/**
 * Individual Pokémon card component
 */

'use client';

import Image from 'next/image';
import type { Pokemon } from '@/types/game';

interface PokemonCardProps {
  pokemon: Pokemon;
  isSelected?: boolean;
  isDiscarded?: boolean;
  isSelectable?: boolean;
  onClick?: () => void;
}

export default function PokemonCard({
  pokemon,
  isSelected = false,
  isDiscarded = false,
  isSelectable = false,
  onClick,
}: PokemonCardProps) {
  const baseClasses = 'rounded-lg border-2 p-2 transition-all lg:p-4';

  let stateClasses = 'border-gray-300 bg-white dark:bg-gray-700 dark:border-gray-600';

  if (isSelected) {
    stateClasses = 'border-green-500 bg-green-50 ring-4 ring-green-400 dark:bg-green-900/20';
  } else if (isDiscarded) {
    stateClasses = 'border-gray-300 bg-gray-100 opacity-50 dark:bg-gray-800 dark:border-gray-600';
  }

  const interactiveClasses = isSelectable && !isDiscarded
    ? 'cursor-pointer hover:scale-105 hover:shadow-lg'
    : 'cursor-default';

  return (
    <div
      className={`${baseClasses} ${stateClasses} ${interactiveClasses}`}
      onClick={isSelectable && !isDiscarded ? onClick : undefined}
      role={isSelectable ? 'button' : undefined}
      tabIndex={isSelectable ? 0 : undefined}
      onKeyDown={(e) => {
        if (isSelectable && !isDiscarded && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="flex flex-col items-center">
        <div className="relative h-20 w-20 lg:h-32 lg:w-32">
          {pokemon.spriteUrl ? (
            <Image
              src={pokemon.spriteUrl}
              alt={pokemon.name}
              fill
              className="object-contain"
              sizes="(max-width: 1024px) 80px, 128px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-100 dark:bg-gray-800">
              <span className="text-gray-400">No sprite</span>
            </div>
          )}
        </div>
        <h4 className="mt-1 text-center text-sm font-semibold text-gray-900 dark:text-white lg:mt-2 lg:text-lg">
          {pokemon.name}
        </h4>
        {isSelected && (
          <span className="mt-1 text-sm font-medium text-green-600 dark:text-green-400">
            Selected
          </span>
        )}
        {isDiscarded && (
          <span className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Discarded
          </span>
        )}
      </div>
    </div>
  );
}
