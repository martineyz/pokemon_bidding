/**
 * React Context provider for game state management
 */

'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { gameReducer, createEmptyState } from '@/lib/gameState';
import { fetchRandomPokemonBatch } from '@/lib/pokeapi';
import type { GameState, GameAction, GameConfig, Pokemon } from '@/types/game';

interface GameContextType {
  gameState: GameState;
  dispatch: React.Dispatch<GameAction>;
  initializeGame: (config: GameConfig) => void;
  handleBet: (playerId: string, amount: number) => void;
  handleGiveUp: (playerId: string) => void;
  handleSelectPokemon: (pokemonId: number) => void;
  handlePass: () => void;
  handleStartBidding: (pokemonId: number) => void;
  handleNextBatch: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const STORAGE_KEY = 'pokemon-bidding-game-state';

export function GameProvider({ children }: { children: React.ReactNode }) {
  // Initialize with empty state - will be hydrated from localStorage on client only
  const [gameState, dispatch] = useReducer(gameReducer, createEmptyState());
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isHydrated, setIsHydrated] = React.useState(false);

  // Load game state from localStorage on mount (client-side only)
  useEffect(() => {
    // Only run on client
    if (typeof window === 'undefined') return;
    
    setIsHydrated(true);
    
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsedState = JSON.parse(saved);
        // Validate and restore state
        if (parsedState && parsedState.config) {
          dispatch({ type: 'INITIALIZE_GAME', payload: parsedState.config });
          // Restore other state properties if needed
          // For now, we'll just restore the config and let the user continue from there
        }
      }
    } catch (err) {
      console.error('Error loading game state from localStorage:', err);
    }
  }, []);

  // Save game state to localStorage whenever it changes
  // Save immediately after initialization too (when batch is loaded)
  useEffect(() => {
    // Only save on client and after hydration
    if (typeof window === 'undefined' || !isHydrated) return;
    
    // Always save if we have a valid config (not just defaults)
    if (gameState.config && gameState.config.initialBudget > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      } catch (err) {
        console.error('Error saving game state to localStorage:', err);
      }
    }
  }, [gameState, isHydrated]);

  const loadBatch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const pokemon = await fetchRandomPokemonBatch(3);
      dispatch({ type: 'LOAD_BATCH', payload: { pokemon } });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load Pokémon batch';
      setError(errorMessage);
      console.error('Error loading batch:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load batch when entering batch-selection phase
  useEffect(() => {
    // Only run on client after hydration
    if (typeof window === 'undefined' || !isHydrated) return;
    
    // Load batch if we're in batch-selection phase without a batch
    // Also check that we have a valid config (use specific values for dependency tracking)
    if (
      gameState.phase === 'batch-selection' && 
      !gameState.batchState && 
      !isLoading &&
      gameState.config &&
      gameState.config.initialBudget > 0
    ) {
      loadBatch();
    }
  }, [gameState.phase, gameState.batchState, gameState.currentRound, gameState.currentBatch, gameState.config?.initialBudget, gameState.config?.numberOfRounds, isHydrated, isLoading, loadBatch]);

  const initializeGame = useCallback((config: GameConfig) => {
    // Clear localStorage (only on client)
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
    dispatch({ type: 'INITIALIZE_GAME', payload: config });
    // Trigger batch load immediately after initialization if we're on client
    if (typeof window !== 'undefined' && isHydrated) {
      // Use a small delay to ensure state has updated
      setTimeout(() => {
        if (isHydrated) {
          loadBatch();
        }
      }, 10);
    }
  }, [isHydrated, loadBatch]);

  const handleBet = useCallback((playerId: string, amount: number) => {
    dispatch({ type: 'PLACE_BET', payload: { playerId, amount } });
  }, []);

  const handleGiveUp = useCallback((playerId: string) => {
    dispatch({ type: 'GIVE_UP', payload: { playerId } });
  }, []);

  const handleSelectPokemon = useCallback((pokemonId: number) => {
    dispatch({ type: 'SELECT_POKEMON', payload: { pokemonId } });
  }, []);

  const handlePass = useCallback(() => {
    dispatch({ type: 'PASS' });
  }, []);

  const handleStartBidding = useCallback((pokemonId: number) => {
    dispatch({ type: 'START_BIDDING', payload: { pokemonId } });
  }, []);

  const handleNextBatch = useCallback(async () => {
    dispatch({ type: 'NEXT_BATCH' });
    // Batch will be loaded by the effect hook
  }, []);

  const value: GameContextType = {
    gameState,
    dispatch,
    initializeGame,
    handleBet,
    handleGiveUp,
    handleSelectPokemon,
    handlePass,
    handleStartBidding,
    handleNextBatch,
    isLoading,
    error,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
