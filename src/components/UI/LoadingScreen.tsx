import React from 'react';
import { motion } from 'framer-motion';
import BokeNanoLogo from './BokeNanoLogo';

interface LoadingScreenProps {
  message?: string;
  showProgress?: boolean;
  user?: { id: string } | null;
  profile?: { role: string } | null;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message = "Loading...", 
  showProgress = false,
  user,
  profile 
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/4 left-1/4 w-32 h-32 sm:w-64 sm:h-64 bg-primary-500 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute bottom-1/4 right-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-accent-500 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 text-center">
        {/* Animated BOKE NANO Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-8"
        >
          <div className="relative w-24 h-24 mx-auto">
            {/* Outer rotating ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute inset-0 rounded-full border-2 border-blue-500/30 border-t-blue-500"
            />

            {/* BOKE NANO Logo with animation */}
            <div className="absolute inset-2 flex items-center justify-center">
              <BokeNanoLogo size="lg" animated={true} className="scale-75" />
            </div>
          </div>
        </motion.div>

        {/* Company name with typewriter effect */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-white mb-2 tracking-wide">
            BOKE NANO AG
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-sm text-gray-300"
          >
            Abteilung Expertisen Silvio D. Boschian
          </motion.p>
        </motion.div>

        {/* Loading message */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mb-6"
        >
          <motion.p
            className="text-gray-400 text-lg font-medium"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {message}
          </motion.p>
        </motion.div>

        {/* Progress indicators (only show if requested) */}
        {showProgress && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="space-y-2"
          >
            <div className="flex items-center justify-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className={`w-2 h-2 rounded-full ${
                    user ? 'bg-green-500' : 'bg-yellow-500'
                  }`}
                />
                <span className={`${user ? 'text-green-400' : 'text-yellow-400'}`}>
                  {user ? 'Authentication ✓' : 'Authenticating...'}
                </span>
              </div>
            </div>
            
            {user && (
              <div className="flex items-center justify-center space-x-4 text-sm">
                <div className="flex items-center space-x-2">
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 1, 0.5]
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.3
                    }}
                    className={`w-2 h-2 rounded-full ${
                      profile ? 'bg-green-500' : 'bg-yellow-500'
                    }`}
                  />
                  <span className={`${profile ? 'text-green-400' : 'text-yellow-400'}`}>
                    {profile ? `Profile loaded (${profile.role}) ✓` : 'Loading profile...'}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Professional tagline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.5 }}
          className="mt-8"
        >
          <p className="text-xs text-gray-500 font-light">
            Professional Building Inspection Services
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoadingScreen;
