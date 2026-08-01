"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export const QuestionTimer = () => {
  const [timeLeft, setTimeLeft] = useState(10);

  useEffect(() => {
    if (timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    }
  }, [timeLeft]);

  return (
    <div className="w-full max-w-md p-4 bg-neutral-900 rounded-xl border border-neutral-800 shadow-2xl">
      <div className="flex justify-between items-center mb-3">
        <span className="text-neutral-400 text-sm font-semibold tracking-wider uppercase">
          Time Remaining
        </span>
        <span className={`font-mono text-xl font-bold ${timeLeft <= 3 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
          00:{timeLeft.toString().padStart(2, '0')}
        </span>
      </div>
      
      {/* Background Track */}
      <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden">
        {/* Animated Progress Bar */}
        <motion.div
          initial={{ width: "100%" }}
          animate={{ width: "0%" }}
          transition={{ duration: 10, ease: "linear" }}
          className={`h-full ${timeLeft <= 3 ? 'bg-red-500' : 'bg-emerald-500'}`}
        />
      </div>
    </div>
  );
};