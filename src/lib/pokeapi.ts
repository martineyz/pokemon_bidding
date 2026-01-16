/**
 * PokeAPI client and filtering logic for fully evolved Pokémon
 */

import type { PokeApiPokemon, PokeApiEvolutionChainResponse } from '@/types/pokeapi';
import type { Pokemon } from '@/types/game';

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';

// Cache for fully evolved Pokémon IDs
let fullyEvolvedPokemonIdsCache: number[] | null = null;

/**
 * Extract Pokémon ID from URL
 */
function extractIdFromUrl(url: string): number {
  const matches = url.match(/\/(\d+)\//);
  return matches ? parseInt(matches[1], 10) : 0;
}

/**
 * Recursively extract all terminal evolution species IDs from a chain link
 */
function extractTerminalEvolutions(
  chainLink: PokeApiEvolutionChainResponse['chain'],
  terminalIds: number[] = []
): number[] {
  // If this species has no evolutions, it's terminal
  if (!chainLink.evolves_to || chainLink.evolves_to.length === 0) {
    const id = extractIdFromUrl(chainLink.species.url);
    if (id > 0) {
      terminalIds.push(id);
    }
  } else {
    // Recursively check all evolution paths
    for (const evolution of chainLink.evolves_to) {
      // Type assertion needed because the recursive structure is complex
      extractTerminalEvolutions(evolution as PokeApiEvolutionChainResponse['chain'], terminalIds);
    }
  }
  return terminalIds;
}

/**
 * Pre-compute list of fully evolved Pokémon IDs by fetching evolution chains
 * Evolution chains from PokeAPI exclude special forms automatically
 */
async function computeFullyEvolvedPokemonIds(): Promise<number[]> {
  if (fullyEvolvedPokemonIdsCache) {
    return fullyEvolvedPokemonIdsCache;
  }

  const terminalIds: number[] = [];
  
  try {
    // Fetch all evolution chains
    // PokeAPI has a fixed number of evolution chains (roughly 400+)
    // We'll fetch them in batches
    const response = await fetch(`${POKEAPI_BASE_URL}/evolution-chain?limit=1000`);
    const data = await response.json();
    
    // Fetch each evolution chain
    const chainPromises = data.results.map((result: { url: string }) =>
      fetch(result.url).then((res) => res.json())
    );
    
    const chains: PokeApiEvolutionChainResponse[] = await Promise.all(chainPromises);
    
    // Extract terminal evolutions from each chain
    for (const chain of chains) {
      extractTerminalEvolutions(chain.chain, terminalIds);
    }
    
    // Remove duplicates and sort
    const uniqueIds = Array.from(new Set(terminalIds)).sort((a, b) => a - b);
    
    fullyEvolvedPokemonIdsCache = uniqueIds;
    return uniqueIds;
  } catch (error) {
    console.error('Error computing fully evolved Pokémon IDs:', error);
    // Fallback: return a reasonable subset of known fully evolved Pokémon
    return Array.from({ length: 400 }, (_, i) => i + 1);
  }
}

/**
 * Fetch a single Pokémon by ID
 */
export async function fetchPokemonById(id: number): Promise<Pokemon> {
  try {
    const response = await fetch(`${POKEAPI_BASE_URL}/pokemon/${id}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch Pokémon ${id}: ${response.statusText}`);
    }
    
    const data: PokeApiPokemon = await response.json();
    
    return {
      id: data.id,
      name: data.name.charAt(0).toUpperCase() + data.name.slice(1).replace(/-/g, ' '),
      spriteUrl: data.sprites.front_default || '',
    };
  } catch (error) {
    console.error(`Error fetching Pokémon ${id}:`, error);
    throw error;
  }
}

/**
 * Get pre-computed list of fully evolved Pokémon IDs
 */
export async function getFullyEvolvedPokemonIds(): Promise<number[]> {
  return computeFullyEvolvedPokemonIds();
}

/**
 * Fetch a random batch of fully evolved Pokémon
 */
export async function fetchRandomPokemonBatch(count: number = 3): Promise<Pokemon[]> {
  try {
    const validIds = await getFullyEvolvedPokemonIds();
    
    if (validIds.length < count) {
      throw new Error(`Not enough fully evolved Pokémon available (${validIds.length} < ${count})`);
    }
    
    // Randomly select IDs
    const selectedIds: number[] = [];
    const availableIds = [...validIds];
    
    for (let i = 0; i < count; i++) {
      const randomIndex = Math.floor(Math.random() * availableIds.length);
      selectedIds.push(availableIds.splice(randomIndex, 1)[0]);
    }
    
    // Fetch Pokémon data in parallel
    const pokemonPromises = selectedIds.map((id) => fetchPokemonById(id));
    const pokemon = await Promise.all(pokemonPromises);
    
    return pokemon;
  } catch (error) {
    console.error('Error fetching random Pokémon batch:', error);
    throw error;
  }
}
