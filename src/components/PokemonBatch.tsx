/**
 * Batch of 3 Pokémon for selection
 */

'use client';

import PokemonCard from './PokemonCard';
import type { Pokemon } from '@/types/game';

interface PokemonBatchProps {
  pokemon: Pokemon[];
  selectedPokemonId: number | null;
  discardedPokemonIds: number[];
  isSelectable: boolean;
  onSelect: (pokemonId: number) => void;
}

export default function PokemonBatch({
  pokemon,
  selectedPokemonId,
  discardedPokemonIds,
  isSelectable,
  onSelect,
}: PokemonBatchProps) {
  return (
    <div className="space-y-2 lg:space-y-4">
      <h3 className="text-center text-base font-bold text-gray-900 dark:text-white lg:text-xl">
        Select a Pokémon to Bid On
      </h3>
      <div className="grid grid-cols-3 gap-2 lg:gap-4">
        {pokemon.map((p) => (
          <PokemonCard
            key={p.id}
            pokemon={p}
            isSelected={selectedPokemonId === p.id}
            isDiscarded={discardedPokemonIds.includes(p.id)}
            isSelectable={isSelectable && selectedPokemonId === null}
            onClick={() => onSelect(p.id)}
          />
        ))}
      </div>
    </div>
  );
}
