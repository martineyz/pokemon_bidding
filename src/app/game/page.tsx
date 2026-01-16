/**
 * Main game route orchestrating all game components
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GameProvider, useGame } from '@/context/GameContext';
import GameInfo from '@/components/GameInfo';
import PlayerPanel from '@/components/PlayerPanel';
import PokemonBatch from '@/components/PokemonBatch';
import BiddingPanel from '@/components/BiddingPanel';
import GameEnd from '@/components/GameEnd';

function GameBoard() {
  const router = useRouter();
  const {
    gameState,
    handleSelectPokemon,
    handlePass,
    handleStartBidding,
    handleNextBatch,
    isLoading,
    error,
  } = useGame();
  
  const [showPassOption, setShowPassOption] = useState(false);
  
  // Check if game is initialized - only redirect if config is truly missing
  // Don't redirect during initial load or when batch is being fetched
  useEffect(() => {
    // Only check after client-side hydration to avoid hydration mismatches
    if (typeof window === 'undefined') return;
    
    // If we don't have a config at all, redirect to config screen
    // This only happens if someone navigates directly to /game without initializing
    if (!gameState.config || gameState.config.initialBudget === 0) {
      router.push('/');
      return;
    }
  }, [gameState.config?.initialBudget, router]);
  
  // Determine active player
  const getActivePlayerId = (): string | null => {
    if (gameState.phase === 'batch-selection') {
      return gameState.startingPlayerId;
    }
    if (gameState.phase === 'bidding' && gameState.biddingState) {
      // Active player is the one who should bid next (opposite of last bidder)
      // If lastBidderId is null, starting player should place first bet
      const lastBidderId = gameState.biddingState.lastBidderId;
      if (lastBidderId === null) {
        return gameState.startingPlayerId;
      }
      return lastBidderId === 'player1' ? 'player2' : 'player1';
    }
    return null;
  };
  
  const activePlayerId = getActivePlayerId();
  const activePlayer = activePlayerId
    ? gameState.players.find((p) => p.id === activePlayerId) || gameState.players[0]
    : gameState.players[0];
  
  // Handle pass logic
  const handlePassClick = () => {
    if (gameState.phase === 'batch-selection' && gameState.startingPlayerId === activePlayerId) {
      handlePass();
      setShowPassOption(true);
    }
  };
  
  // Handle selecting pokemon after pass
  const handleSelectAfterPass = (pokemonId: number) => {
    handleStartBidding(pokemonId);
    setShowPassOption(false);
  };
  
  // Handle skip batch if both pass
  const handleSkipBatch = () => {
    setShowPassOption(false);
    handleNextBatch();
  };
  
  // Handle batch completion
  const handleCompleteBatch = async () => {
    await handleNextBatch();
  };
  
  if (gameState.phase === 'game-end') {
    return <GameEnd gameState={gameState} />;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 dark:from-gray-900 dark:to-gray-800">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Game Info */}
        <GameInfo gameState={gameState} activePlayerId={activePlayerId} />
        
        {/* Loading State */}
        {isLoading && (
          <div className="rounded-lg border-2 border-gray-300 bg-white p-8 text-center dark:border-gray-600 dark:bg-gray-800">
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              Loading Pokémon...
            </div>
            <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Please wait while we fetch the next batch
            </div>
          </div>
        )}
        
        {/* Error State */}
        {error && (
          <div className="rounded-lg border-2 border-red-300 bg-red-50 p-4 text-center dark:border-red-600 dark:bg-red-900/20">
            <div className="font-semibold text-red-800 dark:text-red-400">
              Error: {error}
            </div>
            <button
              onClick={handleNextBatch}
              className="mt-2 rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}
        
        {/* Player Panels */}
        {!isLoading && !error && (
          <div className="grid gap-6 md:grid-cols-2">
            <PlayerPanel
              player={gameState.players[0]}
              isActive={activePlayerId === 'player1'}
              playerNumber={1}
            />
            <PlayerPanel
              player={gameState.players[1]}
              isActive={activePlayerId === 'player2'}
              playerNumber={2}
            />
          </div>
        )}
        
        {/* Batch Selection Phase */}
        {!isLoading && !error && gameState.phase === 'batch-selection' && gameState.batchState && (
          <div className="space-y-6">
            <PokemonBatch
              pokemon={gameState.batchState.pokemon}
              selectedPokemonId={gameState.batchState.selectedPokemon?.id || null}
              discardedPokemonIds={gameState.batchState.discardedPokemonIds}
              isSelectable={
                gameState.startingPlayerId === activePlayerId && !showPassOption
              }
              onSelect={handleSelectPokemon}
            />
            
            {/* Starting Player Actions */}
            {gameState.startingPlayerId === activePlayerId && !showPassOption && (
              <div className="rounded-lg border-2 border-gray-300 bg-white p-4 dark:border-gray-600 dark:bg-gray-800">
                <button
                  onClick={handlePassClick}
                  className="rounded-lg bg-gray-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Pass (Let other player choose)
                </button>
              </div>
            )}
            
            {/* Other Player Actions After Pass */}
            {showPassOption && gameState.startingPlayerId !== activePlayerId && (
              <div className="space-y-4 rounded-lg border-2 border-gray-300 bg-white p-4 dark:border-gray-600 dark:bg-gray-800">
                <p className="text-gray-900 dark:text-white">
                  The starting player passed. Select a Pokémon to bid on, or pass to skip this batch.
                </p>
                <PokemonBatch
                  pokemon={gameState.batchState.pokemon}
                  selectedPokemonId={null}
                  discardedPokemonIds={[]}
                  isSelectable={true}
                  onSelect={handleSelectAfterPass}
                />
                <div className="flex justify-center">
                  <button
                    onClick={handleSkipBatch}
                    className="rounded-lg bg-gray-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Pass (Skip Batch)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Bidding Phase */}
        {!isLoading && !error && gameState.phase === 'bidding' && gameState.batchState && gameState.biddingState && (
          <div className="space-y-6">
            <PokemonBatch
              pokemon={gameState.batchState.pokemon}
              selectedPokemonId={gameState.batchState.selectedPokemon?.id || null}
              discardedPokemonIds={gameState.batchState.discardedPokemonIds}
              isSelectable={false}
              onSelect={() => {}}
            />
            
            <BiddingPanel
              currentBid={gameState.biddingState.currentBid}
              lastBidderId={gameState.biddingState.lastBidderId}
              activePlayer={activePlayer}
              minBet={gameState.config.minimumBet}
              betIncrement={gameState.config.betIncrement}
            />
          </div>
        )}
        
        {/* Round End Phase */}
        {!isLoading && !error && gameState.phase === 'round-end' && (
          <div className="rounded-lg border-2 border-green-300 bg-green-50 p-6 text-center dark:border-green-600 dark:bg-green-900/20">
            <h3 className="mb-2 text-2xl font-bold text-green-800 dark:text-green-400">
              Batch Complete!
            </h3>
            {gameState.biddingState && gameState.batchState?.selectedPokemon && (
              <p className="mb-4 text-gray-700 dark:text-gray-300">
                {gameState.biddingState.lastBidderId === 'player1' ? 'Player 1' : 'Player 2'} won{' '}
                {gameState.batchState.selectedPokemon.name} for ${gameState.biddingState.currentBid}
              </p>
            )}
            <button
              onClick={handleCompleteBatch}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              Continue to Next Batch
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GamePage() {
  return <GameBoard />;
}
