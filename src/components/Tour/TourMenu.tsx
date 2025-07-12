import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HelpCircle, 
  Play, 
  CheckCircle, 
  Clock, 
  X,
  RotateCcw,
  Settings
} from 'lucide-react';
import { useTour } from '../../contexts/TourContext';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { getToursByRole } from '../../config/tourConfigs';

interface TourMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const TourMenu: React.FC<TourMenuProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const {
    startTour,
    isTourCompleted,
    tourState,
    updateTourPreferences,
    resetAllTours,
  } = useTour();

  const [showSettings, setShowSettings] = useState(false);

  const availableTours = profile?.role ? getToursByRole(profile.role) : [];

  const handleStartTour = (tourId: string) => {
    startTour(tourId);
    onClose();
  };

  const handleResetTours = () => {
    resetAllTours();
    setShowSettings(false);
  };

  const toggleAutoStart = () => {
    updateTourPreferences({
      autoStartTours: !tourState.tourPreferences.autoStartTours,
    });
  };

  const toggleDisableAll = () => {
    updateTourPreferences({
      disableAllTours: !tourState.tourPreferences.disableAllTours,
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="w-full max-w-md bg-dark-800 rounded-xl border border-gray-700 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-500/20 rounded-lg">
                <HelpCircle className="h-5 w-5 text-primary-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {t('tour.menu.title', 'Platform Tours')}
                </h3>
                <p className="text-sm text-gray-400">
                  {t('tour.menu.subtitle', 'Learn how to use the platform')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-gray-400 hover:text-gray-300 hover:bg-dark-700 rounded-lg transition-all"
              >
                <Settings className="h-4 w-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-300 hover:bg-dark-700 rounded-lg transition-all"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>
          </div>

          {/* Settings Panel */}
          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-b border-gray-700 overflow-hidden"
              >
                <div className="p-4 space-y-4">
                  <h4 className="text-sm font-medium text-gray-300">
                    {t('tour.settings.title', 'Tour Settings')}
                  </h4>
                  
                  <div className="space-y-3">
                    <label className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        {t('tour.settings.autoStart', 'Auto-start tours for new features')}
                      </span>
                      <input
                        type="checkbox"
                        checked={tourState.tourPreferences.autoStartTours}
                        onChange={toggleAutoStart}
                        className="w-4 h-4 text-primary-500 bg-dark-700 border-gray-600 rounded focus:ring-primary-500"
                      />
                    </label>
                    
                    <label className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        {t('tour.settings.disableAll', 'Disable all tours')}
                      </span>
                      <input
                        type="checkbox"
                        checked={tourState.tourPreferences.disableAllTours}
                        onChange={toggleDisableAll}
                        className="w-4 h-4 text-primary-500 bg-dark-700 border-gray-600 rounded focus:ring-primary-500"
                      />
                    </label>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleResetTours}
                    className="flex items-center space-x-2 w-full p-2 text-sm text-warning-400 hover:bg-warning-500/10 rounded-lg transition-all"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{t('tour.settings.reset', 'Reset all tour progress')}</span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tour List */}
          <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
            {availableTours.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400">
                  {t('tour.menu.noTours', 'No tours available for your role')}
                </p>
              </div>
            ) : (
              availableTours.map((tour) => {
                const isCompleted = isTourCompleted(tour.id);
                
                return (
                  <motion.div
                    key={tour.id}
                    whileHover={{ scale: 1.02 }}
                    className="p-4 bg-dark-700/50 rounded-lg border border-gray-700 hover:border-gray-600 transition-all cursor-pointer"
                    onClick={() => handleStartTour(tour.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="text-sm font-medium text-white truncate">
                            {tour.name}
                          </h4>
                          {isCompleted ? (
                            <CheckCircle className="h-4 w-4 text-success-400 flex-shrink-0" />
                          ) : (
                            <Clock className="h-4 w-4 text-gray-500 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-gray-400 line-clamp-2">
                          {tour.description}
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <span className="text-xs px-2 py-1 bg-primary-500/20 text-primary-400 rounded">
                            {tour.steps.length} {t('tour.steps', 'steps')}
                          </span>
                          {isCompleted && (
                            <span className="text-xs px-2 py-1 bg-success-500/20 text-success-400 rounded">
                              {t('tour.completed', 'Completed')}
                            </span>
                          )}
                        </div>
                      </div>
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="ml-3 p-2 bg-primary-500/20 text-primary-400 rounded-lg flex-shrink-0"
                      >
                        <Play className="h-4 w-4" />
                      </motion.div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-700 bg-dark-700/30">
            <p className="text-xs text-gray-500 text-center">
              {t('tour.menu.footer', 'Tours help you learn the platform quickly and efficiently')}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TourMenu;
