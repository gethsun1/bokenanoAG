import React from 'react';
import { motion } from 'framer-motion';

interface GlowingCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
}

const GlowingCard: React.FC<GlowingCardProps> = ({ 
  children, 
  className = '', 
  intensity = 'medium'
}) => {
  const intensityClasses = {
    low: 'shadow-lg',
    medium: 'shadow-xl',
    high: 'shadow-2xl'
  };

  const glowIntensity = {
    low: '0 0 20px',
    medium: '0 0 30px',
    high: '0 0 40px'
  };

  return (
    <motion.div
      className={`relative ${className}`}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Glow effect */}
      <div 
        className={`absolute inset-0 rounded-xl opacity-20 blur-sm`}
        style={{
          background: `linear-gradient(135deg, rgba(0, 150, 136, 0.3), rgba(0, 150, 136, 0.1))`,
          boxShadow: `${glowIntensity[intensity]} rgba(0, 150, 136, 0.3)`
        }}
      ></div>
      
      {/* Main card */}
      <div className={`relative bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-gray-700 ${intensityClasses[intensity]}`}>
        {/* Silver lining */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-gray-300/20 to-transparent opacity-50"></div>
        <div className="relative">
          {children}
        </div>
      </div>
    </motion.div>
  );
};

export default GlowingCard;