import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Home,
  FileText,
  User,
  Receipt,
  LogOut,
  Moon,
  Sun,
  Languages,
  Settings,
  HelpCircle
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import BokeNanoLogo from '../UI/BokeNanoLogo';
import FlagIcon from '../UI/FlagIcon';
import TourMenu from '../Tour/TourMenu';

const ClientHeader: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false);
  const [showTourMenu, setShowTourMenu] = useState(false);

  const handleLogout = async (e: React.MouseEvent) => {
    setShowSidebar(false);
    await logout();
  };

  const handleNavigation = (path: string) => {
    setShowSidebar(false);
    navigate(path);
  };

  return (
    <>
      {/* Ultra Clean Mobile-First Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-dark-900 shadow-sm border-b border-gray-800 relative sticky top-0 z-40 safe-top no-overflow"
        data-tour="client-header"
      >
        <div className="responsive-container">
          <div className="flex justify-between items-center h-16 sm:h-18">
            {/* Clean Logo Section - Mobile Optimized */}
            <motion.div
              className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              onClick={() => handleNavigation('/')}
              data-tour="main-logo"
            >
              <BokeNanoLogo size="md" />
              <div className="flex flex-col min-w-0">
                <span className="text-base sm:text-lg font-bold text-white truncate">
                  {t('app.title')}
                </span>
                <span className="text-xs text-primary-400 font-medium hidden sm:block">
                  Client Portal
                </span>
              </div>
            </motion.div>

            {/* Header Actions */}
            <div className="flex items-center space-x-2">
              {/* Tour Menu Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowTourMenu(true)}
                className="touch-button p-3 rounded-xl text-gray-300 hover:bg-dark-800 transition-all duration-200 shadow-sm border border-gray-700 flex-shrink-0"
                title="Platform Tours"
              >
                <HelpCircle className="h-5 w-5" />
              </motion.button>

              {/* Hamburger Menu Button - Mobile Optimized */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowSidebar(true)}
                className="touch-button p-3 rounded-xl text-gray-300 hover:bg-dark-800 transition-all duration-200 shadow-sm border border-gray-700 flex-shrink-0"
                data-tour="menu-button"
              >
                <Menu className="h-6 w-6" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile-Optimized Full-Screen Sidebar Overlay */}
      <AnimatePresence>
        {showSidebar && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowSidebar(false)}
            />

            {/* Full-Screen Mobile Sidebar */}
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 h-full w-full z-50 safe-top safe-bottom no-overflow"
            >
              {/* Glassmorphism Container - Full Mobile Screen */}
              <div className="h-full bg-dark-900/98 backdrop-blur-xl border-l border-gray-700/50 shadow-2xl flex flex-col">
                {/* Sidebar Header - Mobile Optimized */}
                <div className="mobile-spacing border-b border-gray-700/50 flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <img
                        src="https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop"
                        alt={profile?.full_name}
                        className="h-14 w-14 rounded-full object-cover ring-2 ring-primary-500 shadow-lg flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-base font-semibold text-white truncate">
                          {profile?.full_name}
                        </div>
                        <div className="text-sm text-primary-400">
                          Client
                        </div>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowSidebar(false)}
                      className="touch-button p-3 rounded-xl text-gray-400 hover:text-gray-300 hover:bg-dark-800/50 transition-all flex-shrink-0"
                    >
                      <X className="h-6 w-6" />
                    </motion.button>
                  </div>
                </div>

                {/* Navigation Menu - Mobile Optimized */}
                <div className="mobile-spacing flex-1 overflow-y-auto">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                    Navigation
                  </h3>
                  
                  <div className="space-y-2">
                    <motion.button
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleNavigation('/')}
                      className="w-full flex items-center space-x-4 px-4 py-4 rounded-xl text-gray-300 hover:bg-dark-800/50 transition-all duration-200 touch-button"
                    >
                      <Home className="h-6 w-6 flex-shrink-0" />
                      <span className="font-medium text-base">Dashboard</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleNavigation('/report-viewer')}
                      className="w-full flex items-center space-x-4 px-4 py-4 rounded-xl text-gray-300 hover:bg-dark-800/50 transition-all duration-200 touch-button"
                    >
                      <FileText className="h-6 w-6 flex-shrink-0" />
                      <span className="font-medium text-base">Reports</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleNavigation('/invoices')}
                      className="w-full flex items-center space-x-4 px-4 py-4 rounded-xl text-gray-300 hover:bg-dark-800/50 transition-all duration-200 touch-button"
                    >
                      <Receipt className="h-6 w-6 flex-shrink-0" />
                      <span className="font-medium text-base">Invoices</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleNavigation('/settings')}
                      className="w-full flex items-center space-x-4 px-4 py-4 rounded-xl text-gray-300 hover:bg-dark-800/50 transition-all duration-200 touch-button"
                    >
                      <Settings className="h-6 w-6 flex-shrink-0" />
                      <span className="font-medium text-base">Settings</span>
                    </motion.button>
                  </div>

                  {/* Settings & Preferences - Mobile Optimized */}
                  <div className="mt-8">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                      Preferences
                    </h3>
                    
                    <div className="space-y-2">
                      {/* Language Toggle */}
                      <motion.button
                        whileHover={{ scale: 1.02, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}
                        className="w-full flex items-center space-x-4 px-4 py-4 rounded-xl text-gray-300 hover:bg-dark-800/50 transition-all duration-200 touch-button"
                        data-tour="language-toggle"
                      >
                        <Languages className="h-6 w-6 flex-shrink-0" />
                        <span className="font-medium text-base flex-1 text-left">
                          {language === 'en' ? 'Switch to German' : 'Switch to English'}
                        </span>
                        <div className="flex-shrink-0">
                          <FlagIcon country={language} />
                        </div>
                      </motion.button>

                      {/* Theme Toggle */}
                      <motion.button
                        whileHover={{ scale: 1.02, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                        className="w-full flex items-center space-x-4 px-4 py-4 rounded-xl text-gray-300 hover:bg-dark-800/50 transition-all duration-200 touch-button"
                        data-tour="theme-toggle"
                      >
                        {theme === 'light' ? <Moon className="h-6 w-6 flex-shrink-0" /> : <Sun className="h-6 w-6 flex-shrink-0" />}
                        <span className="font-medium text-base">
                          {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                        </span>
                      </motion.button>
                    </div>
                  </div>
                </div>

                {/* Logout Section - Mobile Optimized */}
                <div className="mobile-spacing safe-bottom flex-shrink-0 border-t border-gray-700/50">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-4 px-4 py-4 rounded-xl text-red-400 hover:bg-red-900/20 transition-all duration-200 touch-button"
                  >
                    <LogOut className="h-6 w-6 flex-shrink-0" />
                    <span className="font-medium text-base">{t('auth.logout')}</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Tour Menu */}
      <TourMenu
        isOpen={showTourMenu}
        onClose={() => setShowTourMenu(false)}
      />
    </>
  );
};

export default ClientHeader;