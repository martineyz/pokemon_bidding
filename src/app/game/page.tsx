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
      // If starting player passed, the other player is now active
      if (showPassOption) {
        return gameState.startingPlayerId === 'player1' ? 'player2' : 'player1';
      }
      return gameState.startingPlayerId;
    }
    if (gameState.phase === 'bidding' && gameState.biddingState) {
      // Active player is the one who should bid next (opposite of last bidder)
      const lastBidderId = gameState.biddingState.lastBidderId;
      return lastBidderId === 'player1' ? 'player2' : 'player1';
    }
    return null;
  };

  const activePlayerId = getActivePlayerId();
  const activePlayer = activePlayerId
    ? gameState.players.find((p) => p.id === activePlayerId) || gameState.players[0]
    : gameState.players[0];

  // Check if active player can afford to bid
  const canAffordBid = activePlayer.money >= gameState.config.minimumBet;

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
    <div className="h-screen overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="grid h-full max-h-screen grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto_auto] gap-3 p-3 lg:grid-cols-[250px_1fr_250px] lg:grid-rows-[88px_minmax(0,1fr)_auto]">
        {/* Top Center: Game Info */}
        <div className="lg:col-start-2 lg:col-end-3">
          <GameInfo gameState={gameState} activePlayerId={activePlayerId} />
        </div>

        {/* Left Side: Player 1 */}
        <div
          className="row-start-1 row-end-2 hidden lg:block lg:col-start-1 lg:col-end-2 lg:row-start-1 lg:row-end-3"
          style={{ height: 'calc(100vh - 2rem - 88px - 1rem)' }}
        >
          <PlayerPanel
            player={gameState.players[0]}
            isActive={activePlayerId === 'player1'}
            playerNumber={1}
          />
        </div>

        {/* Center: Main Game Area */}
        <div className="row-start-2 row-end-3 flex min-h-0 flex-col items-center justify-start space-y-3 overflow-y-auto px-2 py-1 lg:col-start-2 lg:col-end-3 lg:justify-center lg:space-y-4 lg:px-4">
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

          {/* Pokémon Batch - Top Center */}
          {!isLoading && !error && gameState.batchState && (
            <div className="w-full max-w-4xl flex-shrink-0">
              <PokemonBatch
                pokemon={gameState.batchState.pokemon}
                selectedPokemonId={gameState.batchState.selectedPokemon?.id || null}
                discardedPokemonIds={gameState.batchState.discardedPokemonIds}
                isSelectable={
                  canAffordBid && (
                    (gameState.phase === 'batch-selection' &&
                      gameState.startingPlayerId === activePlayerId &&
                      !showPassOption) ||
                    showPassOption // Allow selection when pass option is shown (other player's turn)
                  )
                }
                onSelect={showPassOption ? handleSelectAfterPass : handleSelectPokemon}
              />
            </div>
          )}
        </div>

        {/* Right Side: Player 2 */}
        <div
          className="row-start-1 row-end-2 hidden lg:block lg:col-start-3 lg:col-end-4 lg:row-start-1 lg:row-end-3"
          style={{ height: 'calc(100vh - 2rem - 88px - 1rem)' }}
        >
          <PlayerPanel
            player={gameState.players[1]}
            isActive={activePlayerId === 'player2'}
            playerNumber={2}
          />
        </div>

        {/* Mobile: Compact Player Info */}
        <div className="row-start-3 row-end-4 grid grid-cols-2 gap-2 lg:hidden">
          <div className={`rounded-lg border-2 p-2 ${activePlayerId === 'player1' ? 'border-blue-500 bg-blue-50 ring-2 ring-yellow-400 dark:bg-blue-900/20' : 'border-blue-400 bg-blue-50/50 dark:bg-blue-900/10'}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-900 dark:text-white">{gameState.players[0].name}</span>
              <span className="text-sm font-bold text-green-600 dark:text-green-400">${gameState.players[0].money}</span>
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Team: {gameState.players[0].team.length} Pokémon
            </div>
          </div>
          <div className={`rounded-lg border-2 p-2 ${activePlayerId === 'player2' ? 'border-red-500 bg-red-50 ring-2 ring-yellow-400 dark:bg-red-900/20' : 'border-red-400 bg-red-50/50 dark:bg-red-900/10'}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-900 dark:text-white">{gameState.players[1].name}</span>
              <span className="text-sm font-bold text-green-600 dark:text-green-400">${gameState.players[1].money}</span>
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Team: {gameState.players[1].team.length} Pokémon
            </div>
          </div>
        </div>

        {/* Bottom Center: Controls */}
        <div className="lg:col-start-2 lg:col-end-3 row-start-4 row-end-5 lg:row-start-3 lg:row-end-4">
          {!isLoading && !error && (
            <>
              {/* Batch Selection Phase Controls */}
              {gameState.phase === 'batch-selection' && gameState.batchState && (
                <div className="space-y-4">
                  {/* Starting Player Actions */}
                  {gameState.startingPlayerId === activePlayerId && !showPassOption && (
                    <div className="rounded-lg border-2 border-gray-300 bg-white p-4 text-center dark:border-gray-600 dark:bg-gray-800">
                      {canAffordBid ? (
                        <button
                          onClick={handlePassClick}
                          className="rounded-lg bg-gray-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        >
                          Pass (Let other player choose)
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-red-600 dark:text-red-400 font-medium">
                            You don&apos;t have enough money to bid (need ${gameState.config.minimumBet}).
                          </p>
                          <button
                            onClick={handlePassClick}
                            className="rounded-lg bg-gray-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                          >
                            Pass (Forced)
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Other Player Actions After Pass */}
                  {showPassOption && (
                    <div className="space-y-4 rounded-lg border-2 border-gray-300 bg-white p-4 dark:border-gray-600 dark:bg-gray-800">
                      {canAffordBid ? (
                        <>
                          <p className="text-center text-gray-900 dark:text-white">
                            The starting player passed. Select a Pokémon to bid on, or pass to skip this batch.
                          </p>
                          <div className="flex justify-center">
                            <button
                              onClick={handleSkipBatch}
                              className="rounded-lg bg-gray-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                            >
                              Pass (Skip Batch)
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="text-center space-y-2">
                          <p className="text-red-600 dark:text-red-400 font-medium">
                            You don&apos;t have enough money to bid (need ${gameState.config.minimumBet}).
                          </p>
                          <button
                            onClick={handleSkipBatch}
                            className="rounded-lg bg-gray-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                          >
                            Skip Batch (Forced)
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Bidding Phase Controls */}
              {gameState.phase === 'bidding' && gameState.batchState && gameState.biddingState && (
                <BiddingPanel
                  currentBid={gameState.biddingState.currentBid}
                  lastBidderId={gameState.biddingState.lastBidderId}
                  activePlayer={activePlayer}
                  minBet={gameState.config.minimumBet}
                  betIncrement={gameState.config.betIncrement}
                />
              )}

              {/* Round End Phase Controls */}
              {gameState.phase === 'round-end' && (
                <div className="rounded-lg border-2 border-green-300 bg-green-50 p-6 text-center dark:border-green-600 dark:bg-green-900/20">
                  <h3 className="mb-2 text-2xl font-bold text-green-800 dark:text-green-400">
                    Batch Complete!
                  </h3>
                  {gameState.biddingState && gameState.batchState?.selectedPokemon && (
                    <p className="mb-4 text-gray-700 dark:text-gray-300">
                      {gameState.players.find((p) => p.id === gameState.biddingState?.lastBidderId)?.name} won{' '}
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function GamePage() {
  return <GameBoard />;
}
