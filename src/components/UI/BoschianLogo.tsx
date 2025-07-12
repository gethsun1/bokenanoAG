import React from 'react';
import { motion } from 'framer-motion';

interface BoschianLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BoschianLogo: React.FC<BoschianLogoProps> = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  return (
    <motion.div 
      className={`relative ${sizeClasses[size]} ${className}`}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
    >
      {/* Main teal diamond */}
      <div className="absolute inset-0 transform rotate-45 bg-gradient-to-br from-primary-400 to-primary-600 shadow-lg shadow-primary-500/30">
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent"></div>
      </div>
      
      {/* Black accent layer */}
      <div className="absolute bottom-0 right-0 w-3/4 h-3/4 transform rotate-45 bg-gradient-to-br from-charcoal-800 to-charcoal-900 shadow-md"></div>
      
      {/* Line pattern overlay */}
      <div className="absolute bottom-0 right-0 w-1/2 h-1/2 transform rotate-45 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-charcoal-900">
          <div className="absolute inset-0 bg-repeat-x opacity-60" 
               style={{
                 backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 1px, #0f0f0f 1px, #0f0f0f 2px)`,
                 backgroundSize: '3px 100%'
               }}>
          </div>
        </div>
      </div>
      
      {/* Glow effect */}
      <div className="absolute inset-0 transform rotate-45 bg-primary-500 opacity-20 blur-sm scale-110"></div>
    </motion.div>
  );
};

export default BoschianLogo;