import React from 'react';
import { motion } from 'framer-motion';

const AILoader = ({ text = "AI is analyzing..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
        {/* Outer rotating ring */}
        <motion.div
          className="absolute inset-0 rounded-full border-t-2 border-r-2 border-primary/60"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
        
        {/* Middle pulsing ring */}
        <motion.div
          className="absolute inset-2 rounded-full border-b-2 border-l-2 border-secondary/60"
          animate={{ rotate: -360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />

        {/* Inner pulsing orb */}
        <motion.div
          className="w-8 h-8 rounded-full bg-primary blur-md"
          animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Center core */}
        <div className="absolute w-4 h-4 rounded-full bg-white shadow-neon-cyan" />
      </div>
      
      <motion.p 
        className="text-[11px] font-mono text-primary tracking-[0.2em] uppercase text-glow-cyan"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      >
        {text}
      </motion.p>
    </div>
  );
};

export default AILoader;
