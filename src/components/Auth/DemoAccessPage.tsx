import React from 'react';
import { motion } from 'framer-motion';
import { Building2, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import BokeNanoLogo from '../UI/BokeNanoLogo';

const DemoAccessPage: React.FC = () => {
  const { login } = useAuth();

  const handleAdminAccess = async () => {
    try {
      await login('flavio@bokenano.ch', 'demo123');
    } catch (error) {
      console.error('Admin login failed:', error);
    }
  };

  const handleClientAccess = async () => {
    try {
      await login('client@example.com', 'demo123');
    } catch (error) {
      console.error('Client login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50 dark:from-dark-900 dark:to-dark-800 flex items-center justify-center p-4 relative overflow-hidden">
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

      <div className="w-full max-w-md space-y-8 relative z-10">
        {/* Header */}
        <motion.div 
          className="text-center"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <motion.div 
            className="flex justify-center mb-6"
            whileHover={{ scale: 1.1 }}
          >
            <BokeNanoLogo size="lg" />
          </motion.div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            BOKE NANO AG
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-300">
            Building Inspection Platform Demo
          </p>
        </motion.div>

        {/* Demo Access Options */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="space-y-4"
        >
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleAdminAccess}
            className="w-full flex items-center justify-between p-6 bg-white dark:bg-dark-800 rounded-xl shadow-lg hover:shadow-xl border border-gray-200 dark:border-gray-700 transition-all"
          >
            <div className="flex items-center">
              <div className="bg-primary-100 dark:bg-primary-900/30 p-3 rounded-full mr-4">
                <Building2 className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Admin Access
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Login as Flavio Boschian
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-primary-500" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleClientAccess}
            className="w-full flex items-center justify-between p-6 bg-white dark:bg-dark-800 rounded-xl shadow-lg hover:shadow-xl border border-gray-200 dark:border-gray-700 transition-all"
          >
            <div className="flex items-center">
              <div className="bg-accent-100 dark:bg-accent-900/30 p-3 rounded-full mr-4">
                <User className="h-6 w-6 text-accent-600 dark:text-accent-400" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Client Access
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Login as Demo Client
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-accent-500" />
          </motion.button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="text-center text-sm text-gray-500 dark:text-gray-400"
        >
          <p>Click on any option to access the demo</p>
          <p className="mt-2">© 2024 BOKE NANO AG. All rights reserved.</p>
        </motion.div>
      </div>
    </div>
  );
};

export default DemoAccessPage;