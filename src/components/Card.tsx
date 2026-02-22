import React from 'react';
import { CardData, Suit } from '../types';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CardProps {
  card: CardData;
  isFaceUp?: boolean;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}

const SuitIcon = ({ suit }: { suit: Suit }) => {
  switch (suit) {
    case 'hearts': return <span className="text-red-500">♥</span>;
    case 'diamonds': return <span className="text-red-500">♦</span>;
    case 'clubs': return <span className="text-zinc-900">♣</span>;
    case 'spades': return <span className="text-zinc-900">♠</span>;
  }
};

export const Card: React.FC<CardProps> = ({ card, isFaceUp = true, onClick, className, disabled }) => {
  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={isFaceUp && !disabled ? { y: -20, scale: 1.05 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={cn(
        "relative w-24 h-36 sm:w-28 sm:h-40 rounded-xl shadow-lg cursor-pointer transition-shadow border-2",
        isFaceUp ? "bg-white border-zinc-200" : "bg-indigo-700 border-indigo-800",
        disabled && "cursor-not-allowed opacity-80",
        className
      )}
    >
      {isFaceUp ? (
        <div className="flex flex-col h-full p-2 justify-between select-none">
          <div className="flex flex-col items-start leading-none">
            <span className={cn("text-lg font-bold", (card.suit === 'hearts' || card.suit === 'diamonds') ? "text-red-500" : "text-zinc-900")}>
              {card.rank}
            </span>
            <SuitIcon suit={card.suit} />
          </div>
          
          <div className="flex justify-center items-center text-4xl">
            <SuitIcon suit={card.suit} />
          </div>

          <div className="flex flex-col items-end leading-none rotate-180">
            <span className={cn("text-lg font-bold", (card.suit === 'hearts' || card.suit === 'diamonds') ? "text-red-500" : "text-zinc-900")}>
              {card.rank}
            </span>
            <SuitIcon suit={card.suit} />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-full">
          <div className="w-16 h-24 border-2 border-white/20 rounded-lg flex items-center justify-center">
             <div className="w-8 h-8 rounded-full bg-white/10" />
          </div>
        </div>
      )}
    </motion.div>
  );
};
