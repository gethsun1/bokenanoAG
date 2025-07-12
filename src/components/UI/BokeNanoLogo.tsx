import React from 'react';
import { motion } from 'framer-motion';
import { Droplets, Building2 } from 'lucide-react';

interface BokeNanoLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  animated?: boolean;
}

const BokeNanoLogo: React.FC<BokeNanoLogoProps> = ({
  size = 'md',
  className = '',
  animated = false
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  return (
    <motion.div
      className={`relative ${sizeClasses[size]} ${className}`}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
    >
      {/* Main diamond-shaped background inspired by BOKE NANO logo */}
      <div className="absolute inset-0 transform rotate-45 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 shadow-lg shadow-blue-500/30 rounded-lg">
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent rounded-lg"></div>
      </div>

      {/* Water droplet icon representing BOKE NANO's water expertise */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={animated ? {
            y: [0, -2, 0],
            scale: [1, 1.05, 1]
          } : {}}
          transition={{
            duration: 3,
            repeat: animated ? Infinity : 0,
            ease: "easeInOut"
          }}
        >
          <Droplets className={`${iconSizes[size]} text-white drop-shadow-sm`} />
        </motion.div>
      </div>

      {/* Small building icon in corner for inspection services */}
      <div className="absolute bottom-0 right-0 transform translate-x-1 translate-y-1">
        <Building2 className="h-3 w-3 text-blue-300 opacity-80" />
      </div>

      {/* Glow effect */}
      <div className="absolute inset-0 rounded-full bg-blue-500 opacity-20 blur-sm scale-110"></div>

      {/* Animated ripple effect for loading states */}
      {animated && (
        <>
          <motion.div
            animate={{
              scale: [1, 2, 1],
              opacity: [0.5, 0, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeOut"
            }}
            className="absolute inset-0 rounded-full border border-blue-400/50"
          />
          <motion.div
            animate={{
              scale: [1, 1.8, 1],
              opacity: [0.3, 0, 0.3]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeOut",
              delay: 0.5
            }}
            className="absolute inset-0 rounded-full border border-blue-300/30"
          />
        </>
      )}
    </motion.div>
  );
};

export default BokeNanoLogo;