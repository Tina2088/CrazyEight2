/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { CardData, GameState, GameStatus, Suit, Turn } from './types';
import { createDeck, isValidMove, shuffle } from './utils/deck';
import { Card } from './components/Card';
import { SuitSelector } from './components/SuitSelector';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Play, Info, ChevronRight } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    deck: [],
    playerHand: [],
    aiHand: [],
    discardPile: [],
    currentTurn: 'player',
    status: 'waiting',
    wildSuit: null,
    winner: null,
  });

  const [pendingWildCard, setPendingWildCard] = useState<CardData | null>(null);
  const [message, setMessage] = useState<string>("欢迎来到疯狂 8 点！");

  const startGame = () => {
    const fullDeck = createDeck();
    const playerHand = fullDeck.splice(0, 8);
    const aiHand = fullDeck.splice(0, 8);
    
    // First card cannot be an 8
    let discardIndex = 0;
    while (fullDeck[discardIndex].rank === '8') {
      discardIndex++;
    }
    const discardPile = [fullDeck.splice(discardIndex, 1)[0]];

    setGameState({
      deck: fullDeck,
      playerHand,
      aiHand,
      discardPile,
      currentTurn: 'player',
      status: 'playing',
      wildSuit: null,
      winner: null,
    });
    setMessage("轮到你了！匹配花色或点数。");
  };

  const drawCard = (turn: Turn) => {
    if (gameState.status !== 'playing' || gameState.currentTurn !== turn) return;

    setGameState(prev => {
      if (prev.deck.length === 0) {
        setMessage(`${turn === 'player' ? '你' : 'AI'} 跳过了 - 没有可摸的牌了！`);
        return { ...prev, currentTurn: turn === 'player' ? 'ai' : 'player' };
      }

      const newDeck = [...prev.deck];
      const drawnCard = newDeck.pop()!;
      const newHand = turn === 'player' ? [...prev.playerHand, drawnCard] : [...prev.aiHand, drawnCard];

      return {
        ...prev,
        deck: newDeck,
        [turn === 'player' ? 'playerHand' : 'aiHand']: newHand,
        currentTurn: turn === 'player' ? 'ai' : 'player',
      };
    });
    
    if (turn === 'player') setMessage("你摸了一张牌。轮到 AI 了。");
  };

  const playCard = (card: CardData, turn: Turn) => {
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    
    if (!isValidMove(card, topCard, gameState.wildSuit)) {
      if (turn === 'player') setMessage("无效的出牌！请匹配花色、点数，或者打出 8。");
      return;
    }

    if (card.rank === '8') {
      if (turn === 'player') {
        setPendingWildCard(card);
        setGameState(prev => ({ ...prev, status: 'selecting_suit' }));
        return;
      } else {
        // AI logic for 8 is handled in aiTurn
        return;
      }
    }

    executeMove(card, turn, null);
  };

  const executeMove = (card: CardData, turn: Turn, newWildSuit: Suit | null) => {
    setGameState(prev => {
      const currentHand = turn === 'player' ? prev.playerHand : prev.aiHand;
      const newHand = currentHand.filter(c => c.id !== card.id);
      const newDiscardPile = [...prev.discardPile, card];
      
      const isGameOver = newHand.length === 0;
      
      return {
        ...prev,
        [turn === 'player' ? 'playerHand' : 'aiHand']: newHand,
        discardPile: newDiscardPile,
        currentTurn: turn === 'player' ? 'ai' : 'player',
        wildSuit: newWildSuit,
        status: isGameOver ? 'game_over' : 'playing',
        winner: isGameOver ? turn : null,
      };
    });

    if (turn === 'player') {
      setMessage(`你打出了 ${card.suit} ${card.rank}。轮到 AI 了。`);
    }
  };

  const handleSuitSelect = (suit: Suit) => {
    if (pendingWildCard) {
      executeMove(pendingWildCard, 'player', suit);
      setPendingWildCard(null);
      setMessage(`你打出了 8！新花色是 ${suit}。`);
    }
  };

  const aiTurn = useCallback(() => {
    if (gameState.status !== 'playing' || gameState.currentTurn !== 'ai') return;

    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    
    // 1. Try to play a non-8 card
    const validNon8 = gameState.aiHand.find(c => c.rank !== '8' && isValidMove(c, topCard, gameState.wildSuit));
    
    if (validNon8) {
      setTimeout(() => executeMove(validNon8, 'ai', null), 1000);
      return;
    }

    // 2. Try to play an 8
    const wildCard = gameState.aiHand.find(c => c.rank === '8');
    if (wildCard) {
      // AI chooses the suit it has the most of
      const suitCounts = gameState.aiHand.reduce((acc, c) => {
        acc[c.suit] = (acc[c.suit] || 0) + 1;
        return acc;
      }, {} as Record<Suit, number>);
      
      const bestSuit = (Object.keys(suitCounts) as Suit[]).sort((a, b) => suitCounts[b] - suitCounts[a])[0] || 'hearts';
      
      setTimeout(() => {
        executeMove(wildCard, 'ai', bestSuit);
        setMessage(`AI 打出了 8！新花色是 ${bestSuit}。`);
      }, 1000);
      return;
    }

    // 3. Draw a card
    setTimeout(() => drawCard('ai'), 1000);
  }, [gameState]);

  useEffect(() => {
    if (gameState.currentTurn === 'ai' && gameState.status === 'playing') {
      aiTurn();
    }
  }, [gameState.currentTurn, gameState.status, aiTurn]);

  return (
    <div className="min-h-screen bg-[#1a1c2c] text-white font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="p-4 flex justify-between items-center border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="text-2xl font-bold italic">8</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight uppercase italic font-serif">Tina疯狂8点</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
            <div className={`w-2 h-2 rounded-full ${gameState.currentTurn === 'player' ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`} />
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {gameState.currentTurn === 'player' ? '你的回合' : "AI 思考中..."}
            </span>
          </div>
          <button 
            onClick={startGame}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            title="重新开始游戏"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-8 flex flex-col gap-8 min-h-[calc(100vh-73px)]">
        {gameState.status === 'waiting' ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-8">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-4"
            >
              <h2 className="text-5xl sm:text-7xl font-black italic font-serif tracking-tighter">Tina疯狂8点</h2>
              <p className="text-zinc-400 max-w-md mx-auto">经典的匹配花色和点数的纸牌游戏。使用数字 8 作为万能牌来改变战局！</p>
            </motion.div>
            <button 
              onClick={startGame}
              className="group relative px-8 py-4 bg-indigo-600 rounded-2xl font-bold text-xl overflow-hidden shadow-2xl shadow-indigo-500/40 hover:scale-105 transition-transform"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative flex items-center gap-2">
                <Play fill="currentColor" size={24} /> 开始游戏
              </span>
            </button>
          </div>
        ) : (
          <>
            {/* AI Area */}
            <section className="relative py-8">
              <div className="flex flex-col items-center gap-4">
                <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium uppercase tracking-widest">
                  <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-white/10">🤖</div>
                  AI 对手 ({gameState.aiHand.length} 张牌)
                </div>
                <div className="flex justify-center -space-x-12 sm:-space-x-16 overflow-visible h-40 items-center">
                  {gameState.aiHand.map((card, i) => (
                    <Card key={card.id} card={card} isFaceUp={false} className="shadow-2xl" />
                  ))}
                </div>
              </div>
            </section>

            {/* Center Area (Deck & Discard) */}
            <section className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-24 py-8">
              {/* Draw Pile */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-indigo-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Card 
                    card={{} as CardData} 
                    isFaceUp={false} 
                    onClick={() => drawCard('player')}
                    disabled={gameState.currentTurn !== 'player' || gameState.status !== 'playing'}
                    className="relative z-10"
                  />
                  {gameState.deck.length > 0 && (
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-zinc-900 border border-white/20 rounded-full flex items-center justify-center text-xs font-bold z-20">
                      {gameState.deck.length}
                    </div>
                  )}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">摸牌堆</span>
              </div>

              {/* Discard Pile */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <AnimatePresence mode="popLayout">
                    {gameState.discardPile.slice(-1).map((card) => (
                      <Card 
                        key={card.id} 
                        card={card} 
                        className="shadow-[0_0_40px_rgba(0,0,0,0.4)] border-indigo-500/30" 
                      />
                    ))}
                  </AnimatePresence>
                  {gameState.wildSuit && (
                    <motion.div 
                      initial={{ scale: 0, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      className="absolute -top-4 -right-4 w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center text-2xl border-2 border-indigo-500 z-30"
                    >
                      {gameState.wildSuit === 'hearts' && '♥'}
                      {gameState.wildSuit === 'diamonds' && '♦'}
                      {gameState.wildSuit === 'clubs' && '♣'}
                      {gameState.wildSuit === 'spades' && '♠'}
                    </motion.div>
                  )}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">弃牌堆</span>
              </div>
            </section>

            {/* Message Bar */}
            <div className="text-center py-2">
              <p className="text-indigo-300 font-medium italic">{message}</p>
            </div>

            {/* Player Area */}
            <section className="relative py-8">
              <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium uppercase tracking-widest">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center border border-white/10">👤</div>
                  你的手牌 ({gameState.playerHand.length} 张牌)
                </div>
                <div className="flex justify-center flex-wrap gap-2 sm:gap-4 max-w-4xl">
                  {gameState.playerHand.map((card) => (
                    <Card 
                      key={card.id} 
                      card={card} 
                      onClick={() => playCard(card, 'player')}
                      disabled={gameState.currentTurn !== 'player' || gameState.status !== 'playing'}
                    />
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Modals */}
      <AnimatePresence>
        {gameState.status === 'selecting_suit' && (
          <SuitSelector onSelect={handleSuitSelect} />
        )}

        {gameState.status === 'game_over' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-zinc-900 border border-white/10 rounded-[2rem] p-12 max-w-md w-full text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-amber-500/20 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-amber-500/30">
                <Trophy className="text-amber-500" size={40} />
              </div>
              <h2 className="text-4xl font-black italic font-serif mb-2 tracking-tight">
                {gameState.winner === 'player' ? '胜利！' : '失败！'}
              </h2>
              <p className="text-zinc-400 mb-8">
                {gameState.winner === 'player' 
                  ? "太棒了！你清空了手牌，赢得了比赛。" 
                  : "AI 这次更胜一筹。下次好运！"}
              </p>
              <button 
                onClick={startGame}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-lg transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw size={20} /> 再玩一次
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="p-6 text-center text-zinc-600 text-xs uppercase tracking-[0.2em] font-bold">
        使用 React & Tailwind 构建 • 标准 52 张扑克牌
      </footer>
    </div>
  );
}
