/**
 * Type definitions for PokeAPI responses
 */

export interface PokeApiPokemon {
  id: number;
  name: string;
  sprites: {
    front_default: string;
  };
  species: {
    name: string;
    url: string;
  };
}

export interface PokeApiEvolutionChain {
  id: number;
  chain: PokeApiChainLink;
}

export interface PokeApiChainLink {
  species: {
    name: string;
    url: string;
  };
  evolves_to: PokeApiChainLink[];
}

export interface PokeApiEvolutionChainResponse {
  id: number;
  chain: {
    species: {
      name: string;
      url: string;
    };
    evolves_to: Array<{
      species: {
        name: string;
        url: string;
      };
      evolves_to: Array<{
        species: {
          name: string;
          url: string;
        };
        evolves_to: unknown[];
      }>;
    }>;
  };
}
