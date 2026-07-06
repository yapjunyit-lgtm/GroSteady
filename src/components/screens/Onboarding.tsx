import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Box, ShoppingCart, ChefHat, ArrowRight, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useSound } from '../../hooks/useSound';
import Button from '../ui/Button';

const SLIDES = [
  {
    icon: Box,
    title: 'Smart Kitchen,\nLess Waste',
    subtitle: 'Your AI-powered kitchen assistant that tracks inventory, suggests recipes, and saves you money.',
    color: 'from-gro-600 to-gro-400',
    bgEmoji: '🥬',
  },
  {
    icon: ChefHat,
    title: 'Cook With\nWhat You Have',
    subtitle: 'Get AI recipe recommendations based on what\'s in your fridge. Never let ingredients go to waste again.',
    color: 'from-gro-500 to-leaf-400',
    bgEmoji: '👨‍🍳',
  },
  {
    icon: ShoppingCart,
    title: 'Quantum-Optimized\nShopping',
    subtitle: 'Find the best store combinations and prices using quantum computing. Save time and money.',
    color: 'from-purple-600 to-gro-500',
    bgEmoji: '⚛️',
  },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const { dispatch } = useApp();
  const { playClick, playTransition, playSuccess } = useSound();

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      playTransition();
      setStep((s) => s + 1);
    } else {
      playSuccess();
      dispatch({ type: 'COMPLETE_ONBOARDING' });
    }
  };

  const slide = SLIDES[step];
  const Icon = slide.icon;

  return (
    <div className="h-full flex flex-col bg-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gro-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center text-center"
          >
            {/* Icon */}
            <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${slide.color} flex items-center justify-center mb-8 shadow-2xl`}>
              <Icon size={44} className="text-white" />
            </div>

            {/* Big emoji background */}
            <span className="text-6xl mb-4 animate-float">{slide.bgEmoji}</span>

            {/* Title */}
            <h2 className="text-3xl font-extrabold text-surface-900 mb-4 leading-tight whitespace-pre-line">
              {slide.title}
            </h2>

            {/* Subtitle */}
            <p className="text-surface-600 text-sm leading-relaxed max-w-[280px]">
              {slide.subtitle}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Logo */}
        <div className="mt-10 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gro-500 to-leaf-500 flex items-center justify-center">
            <Leaf size={18} className="text-surface-900" />
          </div>
          <span className="text-surface-900 font-bold text-lg">GroSteady</span>
        </div>
      </div>

      {/* Bottom */}
      <div className="px-8 pb-12 relative z-10">
        {/* Dots */}
        <div className="flex justify-center gap-2 mb-6">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                playClick();
                setStep(i);
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                i === step
                  ? 'bg-gro-500 w-6'
                  : 'bg-surface-200 hover:bg-surface-2000'
              }`}
            />
          ))}
        </div>

        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={handleNext}
        >
          {step === SLIDES.length - 1 ? (
            <>
              Get Started <Check size={18} />
            </>
          ) : (
            <>
              Continue <ArrowRight size={18} />
            </>
          )}
        </Button>

        {step < SLIDES.length - 1 && (
          <button
            onClick={() => dispatch({ type: 'COMPLETE_ONBOARDING' })}
            className="w-full text-center mt-4 text-surface-500 text-sm hover:text-surface-700 transition-colors"
          >
            Skip
          </button>
        )}
      </div>
    </div>
  );
}
