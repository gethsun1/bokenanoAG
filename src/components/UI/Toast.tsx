import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, XCircle, Info, X } from 'lucide-react';

interface ToastProps {
  isVisible: boolean;
  onClose: () => void;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

const Toast: React.FC<ToastProps> = ({
  isVisible,
  onClose,
  type,
  title,
  message,
  duration = 5000,
  position = 'top-right'
}) => {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-success-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-error-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-warning-500" />;
      case 'info':
        return <Info className="h-5 w-5 text-primary-500" />;
      default:
        return <Info className="h-5 w-5 text-primary-500" />;
    }
  };

  const getColors = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-white dark:bg-dark-800',
          border: 'border-success-200 dark:border-success-800',
          accent: 'bg-success-500'
        };
      case 'error':
        return {
          bg: 'bg-white dark:bg-dark-800',
          border: 'border-error-200 dark:border-error-800',
          accent: 'bg-error-500'
        };
      case 'warning':
        return {
          bg: 'bg-white dark:bg-dark-800',
          border: 'border-warning-200 dark:border-warning-800',
          accent: 'bg-warning-500'
        };
      case 'info':
        return {
          bg: 'bg-white dark:bg-dark-800',
          border: 'border-primary-200 dark:border-primary-800',
          accent: 'bg-primary-500'
        };
      default:
        return {
          bg: 'bg-white dark:bg-dark-800',
          border: 'border-gray-200 dark:border-gray-800',
          accent: 'bg-gray-500'
        };
    }
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'top-right':
        return 'top-4 right-4';
      case 'top-left':
        return 'top-4 left-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      case 'top-center':
        return 'top-4 left-1/2 transform -translate-x-1/2';
      case 'bottom-center':
        return 'bottom-4 left-1/2 transform -translate-x-1/2';
      default:
        return 'top-4 right-4';
    }
  };

  const colors = getColors();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={`fixed z-[200] ${getPositionClasses()} w-full max-w-sm`}
        >
          <div className={`${colors.bg} rounded-lg shadow-2xl border ${colors.border} overflow-hidden`}>
            {/* Accent bar */}
            <div className={`h-1 ${colors.accent}`} />
            
            <div className="p-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-0.5">
                  {getIcon()}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {title}
                  </h4>
                  {message && (
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {message}
                    </p>
                  )}
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="flex-shrink-0 p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;