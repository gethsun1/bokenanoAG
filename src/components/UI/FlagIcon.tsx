import React from 'react';
import { motion } from 'framer-motion';

interface FlagIconProps {
  country: 'de' | 'en';
  size?: 'sm' | 'md';
}

const FlagIcon: React.FC<FlagIconProps> = ({ country, size = 'sm' }) => {
  const sizeClasses = {
    sm: 'w-5 h-4',
    md: 'w-6 h-5'
  };

  return (
    <motion.div 
      className={`${sizeClasses[size]} rounded-sm overflow-hidden shadow-sm`}
      whileHover={{ scale: 1.1 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
    >
      {country === 'de' ? (
        // German flag
        <div className="w-full h-full flex flex-col">
          <div className="flex-1 bg-black"></div>
          <div className="flex-1 bg-red-600"></div>
          <div className="flex-1 bg-yellow-400"></div>
        </div>
      ) : (
        // UK flag (simplified)
        <div className="w-full h-full bg-blue-700 relative">
          {/* White cross */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-1 bg-white"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-full w-1 bg-white"></div>
          </div>
          {/* Red cross */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-0.5 bg-red-600"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-full w-0.5 bg-red-600"></div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default FlagIcon;