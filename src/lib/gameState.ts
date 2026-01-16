/**
 * Game state reducer and initial state management
 */

import type { GameState, GameAction, GameConfig, Pokemon, Player } from '@/types/game';
import { canPlaceBet, getStartingPlayer } from './gameRules';

/**
 * Create initial game state
 */
function createInitialState(config: GameConfig): GameState {
  const player1: Player = {
    id: 'player1',
    name: 'Player 1',
    money: config.initialBudget,
    team: [],
  };
  
  const player2: Player = {
    id: 'player2',
    name: 'Player 2',
    money: config.initialBudget,
    team: [],
  };
  
  return {
    config,
    players: [player1, player2],
    currentRound: 1,
    currentBatch: 1,
    phase: 'batch-selection',
    batchState: null,
    biddingState: null,
    startingPlayerId: null,
  };
}

/**
 * Calculate total batches for the game
 */
function getTotalBatches(config: GameConfig): number {
  return config.numberOfRounds * 2;
}

/**
 * Get current batch index (0-based, counting all batches)
 */
function getCurrentBatchIndex(state: GameState): number {
  return (state.currentRound - 1) * 2 + (state.currentBatch - 1);
}

/**
 * Check if game should end
 */
function shouldEndGame(state: GameState): boolean {
  const totalBatches = getTotalBatches(state.config);
  const currentBatchIndex = getCurrentBatchIndex(state);
  return currentBatchIndex >= totalBatches - 1 && state.currentBatch === 2;
}

/**
 * Game state reducer
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'INITIALIZE_GAME': {
      return createInitialState(action.payload);
    }
    
    case 'LOAD_BATCH': {
      const batchIndex = getCurrentBatchIndex(state);
      const startingPlayer = getStartingPlayer(batchIndex);
      const startingPlayerId = startingPlayer === 'player1' ? 'player1' : 'player2';
      
      return {
        ...state,
        phase: 'batch-selection',
        batchState: {
          pokemon: action.payload.pokemon,
          selectedPokemon: null,
          discardedPokemonIds: [],
        },
        biddingState: null,
        startingPlayerId,
      };
    }
    
    case 'SELECT_POKEMON': {
      if (!state.batchState || state.phase !== 'batch-selection') {
        return state;
      }
      
      const selectedPokemon = state.batchState.pokemon.find(
        (p) => p.id === action.payload.pokemonId
      );
      
      if (!selectedPokemon) {
        return state;
      }
      
      const discardedPokemonIds = state.batchState.pokemon
        .filter((p) => p.id !== action.payload.pokemonId)
        .map((p) => p.id);
      
      // Starting player selects Pokémon and should place first bet
      // Set lastBidderId to null so starting player becomes active
      return {
        ...state,
        batchState: {
          ...state.batchState,
          selectedPokemon,
          discardedPokemonIds,
        },
        biddingState: {
          currentBid: 0,
          lastBidderId: null, // null means starting player should place first bet
          isActive: true,
        },
        phase: 'bidding',
      };
    }
    
    case 'PASS': {
      if (!state.batchState || state.phase !== 'batch-selection') {
        return state;
      }
      
      // If starting player passes, the other player can choose
      // If both pass, we skip to next batch
      // For now, we'll mark that starting player passed
      // The UI will handle showing options to the other player
      return state;
    }
    
    case 'START_BIDDING': {
      if (!state.batchState) {
        return state;
      }
      
      const selectedPokemon = state.batchState.pokemon.find(
        (p) => p.id === action.payload.pokemonId
      );
      
      if (!selectedPokemon) {
        return state;
      }
      
      const discardedPokemonIds = state.batchState.pokemon
        .filter((p) => p.id !== action.payload.pokemonId)
        .map((p) => p.id);
      
      // Determine who starts bidding (opposite of starting player if they passed)
      const startingBidderId = state.startingPlayerId === 'player1' ? 'player2' : 'player1';
      
      return {
        ...state,
        batchState: {
          ...state.batchState,
          selectedPokemon,
          discardedPokemonIds,
        },
        biddingState: {
          currentBid: 0,
          lastBidderId: startingBidderId,
          isActive: true,
        },
        phase: 'bidding',
      };
    }
    
    case 'PLACE_BET': {
      if (!state.biddingState || !state.batchState || state.phase !== 'bidding') {
        return state;
      }
      
      const player = state.players.find((p) => p.id === action.payload.playerId);
      if (!player) {
        return state;
      }
      
      // Validate the bet - create a partial config object
      const betConfig = {
        minimumBet: state.config.minimumBet,
        betIncrement: state.config.betIncrement,
      };
      if (!canPlaceBet(player, action.payload.amount, betConfig, state.biddingState.currentBid)) {
        return state;
      }
      
      // Update bidding state
      return {
        ...state,
        biddingState: {
          currentBid: action.payload.amount,
          lastBidderId: action.payload.playerId,
          isActive: true,
        },
      };
    }
    
    case 'GIVE_UP': {
      if (!state.biddingState || !state.batchState || state.phase !== 'bidding') {
        return state;
      }
      
      // The other player wins
      const winnerId = action.payload.playerId === 'player1' ? 'player2' : 'player1';
      const winner = state.players.find((p) => p.id === winnerId);
      
      if (!winner || !state.batchState.selectedPokemon) {
        return state;
      }
      
      // Update winner's money and team
      const updatedPlayers = state.players.map((p) => {
        if (p.id === winnerId) {
          return {
            ...p,
            money: p.money - state.biddingState!.currentBid,
            team: [...p.team, state.batchState!.selectedPokemon!],
          };
        }
        return p;
      }) as [Player, Player];
      
      return {
        ...state,
        players: updatedPlayers,
        biddingState: {
          ...state.biddingState,
          isActive: false,
        },
        phase: 'round-end',
      };
    }
    
    case 'COMPLETE_BATCH': {
      // Move to next batch or round
      if (state.currentBatch === 1) {
        return {
          ...state,
          currentBatch: 2,
          phase: 'batch-selection',
          batchState: null,
          biddingState: null,
        };
      } else {
        // Move to next round
        if (shouldEndGame(state)) {
          return {
            ...state,
            phase: 'game-end',
          };
        } else {
          return {
            ...state,
            currentRound: state.currentRound + 1,
            currentBatch: 1,
            phase: 'batch-selection',
            batchState: null,
            biddingState: null,
          };
        }
      }
    }
    
    case 'NEXT_BATCH': {
      // Alias for COMPLETE_BATCH
      return gameReducer(state, { type: 'COMPLETE_BATCH' });
    }
    
    case 'END_GAME': {
      return {
        ...state,
        phase: 'game-end',
      };
    }
    
    default:
      return state;
  }
}

/**
 * Create initial empty state (for context initialization)
 */
export function createEmptyState(): GameState {
  return createInitialState({
    initialBudget: 1000,
    numberOfRounds: 10,
    minimumBet: 25,
    betIncrement: 25,
  });
}
