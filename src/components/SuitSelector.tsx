import React from 'react';
import { Suit } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SuitSelectorProps {
  onSelect: (suit: Suit) => void;
}

export const SuitSelector: React.FC<SuitSelectorProps> = ({ onSelect }) => {
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
      >
        <h2 className="text-2xl font-bold text-zinc-900 mb-6 text-center italic font-serif">选择一个新花色</h2>
        <div className="grid grid-cols-2 gap-4">
          {suits.map((suit) => (
            <button
              key={suit}
              onClick={() => onSelect(suit)}
              className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-zinc-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
            >
              <span className={`text-5xl mb-2 group-hover:scale-110 transition-transform ${
                (suit === 'hearts' || suit === 'diamonds') ? 'text-red-500' : 'text-zinc-900'
              }`}>
                {suit === 'hearts' && '♥'}
                {suit === 'diamonds' && '♦'}
                {suit === 'clubs' && '♣'}
                {suit === 'spades' && '♠'}
              </span>
              <span className="capitalize font-medium text-zinc-600">
                {suit === 'hearts' && '红心'}
                {suit === 'diamonds' && '方块'}
                {suit === 'clubs' && '梅花'}
                {suit === 'spades' && '黑桃'}
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};
