import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../contexts/LanguageContext';
import FlagIcon from '../UI/FlagIcon';

const ClientFooter: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();

  return (
    <footer className="bg-white dark:bg-dark-900 border-t border-gray-200 dark:border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col space-y-4">
          {/* Company Info */}
          <div className="text-center">
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <div>{t('app.company')}</div>
              <div>{t('app.department')}</div>
              <div>{t('app.address1')}</div>
              <div>{t('app.address2')} • {t('app.address3')}</div>
            </div>
          </div>
          
          {/* Footer Links */}
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('footer.contact')}
            </div>
            
            {/* Language Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-800 transition-all duration-200 border border-gray-200 dark:border-gray-700"
            >
              <FlagIcon country={language} />
              <span className="uppercase font-semibold">{language}</span>
            </motion.button>
            
            <div className="flex space-x-4 text-sm text-gray-500 dark:text-gray-400">
              <a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                {t('footer.terms')}
              </a>
              <a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                {t('footer.privacy')}
              </a>
            </div>
          </div>
          
          {/* Copyright */}
          <div className="text-center text-xs text-gray-400 dark:text-gray-500 border-t border-gray-200 dark:border-gray-700 pt-4">
            {t('footer.copyright')}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default ClientFooter;