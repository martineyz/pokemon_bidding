/**
 * Core domain types for the Pokémon bidding game
 */

export interface Pokemon {
  id: number;
  name: string;
  spriteUrl: string;
}

export interface Player {
  id: string;
  name: string;
  money: number;
  team: Pokemon[];
}

export interface GameConfig {
  initialBudget: number;
  numberOfRounds: number;
  minimumBet: number;
  betIncrement: number;
  player1Name: string;
  player2Name: string;
}

export interface BiddingState {
  currentBid: number;
  lastBidderId: string | null;
  isActive: boolean;
}

export interface BatchState {
  pokemon: Pokemon[];
  selectedPokemon: Pokemon | null;
  discardedPokemonIds: number[];
}

export type GamePhase = 'batch-selection' | 'bidding' | 'round-end' | 'game-end';

export interface GameState {
  config: GameConfig;
  players: [Player, Player];
  currentRound: number;
  currentBatch: number; // 1 or 2
  phase: GamePhase;
  batchState: BatchState | null;
  biddingState: BiddingState | null;
  startingPlayerId: string | null; // ID of player who starts the current batch
}

export type GameAction =
  | { type: 'INITIALIZE_GAME'; payload: GameConfig }
  | { type: 'LOAD_BATCH'; payload: { pokemon: Pokemon[] } }
  | { type: 'SELECT_POKEMON'; payload: { pokemonId: number } }
  | { type: 'PASS' }
  | { type: 'START_BIDDING'; payload: { pokemonId: number } }
  | { type: 'PLACE_BET'; payload: { playerId: string; amount: number } }
  | { type: 'GIVE_UP'; payload: { playerId: string } }
  | { type: 'COMPLETE_BATCH' }
  | { type: 'NEXT_BATCH' }
  | { type: 'END_GAME' };
