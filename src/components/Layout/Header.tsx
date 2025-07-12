import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, LogOut, Menu, X, User } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import BokeNanoLogo from '../UI/BokeNanoLogo';
import FlagIcon from '../UI/FlagIcon';

const Header: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = () => {
    setShowUserMenu(false);
    setShowMobileMenu(false);
    logout();
  };

  return (
    <>
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-dark-900 shadow-sm border-b border-gray-200 dark:border-gray-800 relative sticky top-0 z-50"
      >
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 via-transparent to-primary-500/5"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex justify-between items-center h-16">
            {/* Mobile Menu Button & Logo */}
            <div className="flex items-center space-x-3">
              {user && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="md:hidden p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-800 transition-colors"
                >
                  {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </motion.button>
              )}

              {/* Logo */}
              <motion.div 
                className="flex items-center space-x-3"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <BokeNanoLogo size="md" />
                <div className="flex flex-col">
                  <motion.span 
                    className="text-lg font-bold text-gray-900 dark:text-white"
                    style={{
                      textShadow: theme === 'light' ? '0 0 10px rgba(0, 150, 136, 0.3)' : 'none'
                    }}
                  >
                    {t('app.title')}
                  </motion.span>
                  <span className="text-xs text-primary-600 dark:text-primary-400 font-medium hidden sm:block">
                    {t('app.subtitle')}
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Desktop Controls */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Language Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-800 transition-all duration-200 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md"
              >
                <FlagIcon country={language} />
                <span className="uppercase font-semibold">{language}</span>
              </motion.button>

              {/* Theme Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-800 transition-all duration-200 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md"
                style={{
                  background: theme === 'light' 
                    ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' 
                    : 'linear-gradient(135deg, #1e293b, #0f172a)',
                  boxShadow: theme === 'light' 
                    ? '0 0 20px rgba(251, 191, 36, 0.4)' 
                    : '0 0 20px rgba(30, 41, 59, 0.4)'
                }}
              >
                <motion.div
                  animate={{ rotate: theme === 'light' ? 0 : 180 }}
                  transition={{ duration: 0.3 }}
                >
                  {theme === 'light' ? (
                    <Sun className="h-4 w-4 text-white" />
                  ) : (
                    <Moon className="h-4 w-4 text-gray-300" />
                  )}
                </motion.div>
              </motion.button>

              {/* Desktop User Menu */}
              {user && (
                <div className="flex items-center space-x-3 pl-4 border-l border-gray-200 dark:border-gray-700">
                  <motion.div 
                    className="flex items-center space-x-3"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  >
                    <motion.img
                      whileHover={{ scale: 1.1 }}
                      src={user.avatar || 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover ring-2 ring-primary-500 shadow-lg"
                      style={{
                        boxShadow: '0 0 15px rgba(0, 150, 136, 0.4)'
                      }}
                    />
                    <div className="hidden lg:block">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {user.name}
                      </div>
                      <div className="text-xs text-primary-600 dark:text-primary-400 capitalize">
                        {user.role === 'inspector' ? 'Inspector' : 'Client'}
                      </div>
                    </div>
                  </motion.div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLogout}
                    className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900 dark:hover:text-red-400 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                  </motion.button>
                </div>
              )}
            </div>

            {/* Mobile Controls */}
            <div className="flex md:hidden items-center space-x-2">
              {/* Mobile Theme Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-2 rounded-lg transition-all duration-200"
                style={{
                  background: theme === 'light' 
                    ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' 
                    : 'linear-gradient(135deg, #1e293b, #0f172a)',
                  boxShadow: theme === 'light' 
                    ? '0 0 15px rgba(251, 191, 36, 0.3)' 
                    : '0 0 15px rgba(30, 41, 59, 0.3)'
                }}
              >
                <motion.div
                  animate={{ rotate: theme === 'light' ? 0 : 180 }}
                  transition={{ duration: 0.3 }}
                >
                  {theme === 'light' ? (
                    <Sun className="h-4 w-4 text-white" />
                  ) : (
                    <Moon className="h-4 w-4 text-gray-300" />
                  )}
                </motion.div>
              </motion.button>

              {/* Mobile User Avatar */}
              {user && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="relative"
                >
                  <motion.img
                    src={user.avatar || 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'}
                    alt={user.name}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-primary-500 shadow-lg"
                    style={{
                      boxShadow: '0 0 15px rgba(0, 150, 136, 0.4)'
                    }}
                  />
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile User Menu Dropdown */}
      {showUserMenu && user && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="md:hidden absolute top-16 right-4 z-50 w-64 bg-white dark:bg-dark-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
          style={{
            boxShadow: '0 0 30px rgba(0, 150, 136, 0.2)'
          }}
        >
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <img
                src={user.avatar || 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'}
                alt={user.name}
                className="h-12 w-12 rounded-full object-cover ring-2 ring-primary-500"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {user.name}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {user.email}
                </div>
                <div className="text-xs text-primary-600 dark:text-primary-400 capitalize">
                  {user.role === 'inspector' ? 'Inspector' : 'Client'}
                </div>
              </div>
            </div>
          </div>

          <div className="p-2">
            {/* Language Toggle */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setLanguage(language === 'en' ? 'de' : 'en');
                setShowUserMenu(false);
              }}
              className="w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700 transition-colors"
            >
              <FlagIcon country={language} />
              <span className="font-medium">
                {language === 'en' ? 'Switch to German' : 'Switch to English'}
              </span>
            </motion.button>

            {/* Logout Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span className="font-medium">{t('auth.logout')}</span>
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Click outside to close menus */}
      {(showUserMenu || showMobileMenu) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setShowUserMenu(false);
            setShowMobileMenu(false);
          }}
        />
      )}
    </>
  );
};

export default Header;