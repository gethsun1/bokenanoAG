import React from 'react';
import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface AIBotToggleProps {
  onClick: () => void;
  hasUnread?: boolean;
}

const AIBotToggle: React.FC<AIBotToggleProps> = ({ onClick, hasUnread = false }) => {
  const { profile } = useAuth();

  // Only show for admin role
  if (profile?.role !== 'admin') {
    return null;
  }

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="fixed bottom-4 right-4 z-40 w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center"
      style={{
        boxShadow: '0 4px 20px rgba(0, 150, 136, 0.4)'
      }}
    >
      <motion.div
        animate={{ 
          rotate: [0, 10, -10, 0],
          scale: hasUnread ? [1, 1.1, 1] : 1
        }}
        transition={{ 
          duration: 2, 
          repeat: Infinity, 
          repeatDelay: 3 
        }}
      >
        <Bot className="h-6 w-6" />
      </motion.div>
      
      {hasUnread && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center"
          style={{
            boxShadow: '0 0 10px rgba(244, 67, 54, 0.5)'
          }}
        >
          <span className="text-xs font-bold text-white">!</span>
        </motion.div>
      )}
    </motion.button>
  );
};

export default AIBotToggle;