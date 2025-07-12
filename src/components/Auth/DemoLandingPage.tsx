import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth, AuthErrorType, classifyAuthError } from '../../contexts/AuthContext';
import BokeNanoLogo from '../UI/BokeNanoLogo';
import ForgotPasswordModal from './ForgotPasswordModal';

const DemoLandingPage: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('flavio@bokenano.ch'); // Pre-fill Flavio's email
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [errorType, setErrorType] = useState<AuthErrorType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [showForgotPassword, setShowForgotPassword] = useState(false);



  const handleLogin = async (e: React.FormEvent, isRetry = false) => {
    e.preventDefault();
    console.log('🚀 Login form submitted for:', email);
    setError('');
    setErrorType(null);
    setIsSubmitting(true);

    try {
      console.log('🚀 Calling login function...');
      await login(email, password);
      console.log('🚀 Login successful!');
      // Reset retry count on successful login
      setRetryCount(0);
    } catch (error: any) {
      console.error('🚀 Login failed:', error);

      // Use the new error classification system
      const classifiedError = error.type ? error : classifyAuthError(error);
      console.log('🚀 Classified error for UI:', classifiedError);

      setError(classifiedError.message);
      setErrorType(classifiedError.type);

      // Increment retry count for retryable errors
      if (classifiedError.retryable && !isRetry) {
        setRetryCount(prev => prev + 1);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
    handleLogin(fakeEvent, true);
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 to-dark-800 flex items-center justify-center p-4 relative overflow-hidden">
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

      <div className="relative z-10 w-full max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <div className="mb-6">
            <BokeNanoLogo size="lg" animated={true} className="mx-auto mb-4" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            BOKE NANO AG
          </h1>
          <p className="text-sm text-gray-300 mb-2">
            Abteilung Expertisen Silvio D. Boschian
          </p>
          <p className="text-xs text-gray-400">
            Building Inspection Platform
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
        >
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Inspector Login</h2>
              <p className="text-gray-300 text-sm">Access the building inspection platform</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/20 border border-red-500/50 rounded-lg p-4"
              >
                <div className="flex items-center space-x-3 mb-2">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <span className="text-red-200 text-sm font-medium">{error}</span>
                </div>

                {/* Show retry button for retryable errors */}
                {errorType && [AuthErrorType.NETWORK_ERROR, AuthErrorType.TIMEOUT_ERROR, AuthErrorType.DATABASE_ERROR].includes(errorType) && retryCount < 3 && (
                  <button
                    onClick={handleRetry}
                    disabled={isSubmitting}
                    className="flex items-center space-x-2 text-red-300 hover:text-red-200 text-sm underline disabled:opacity-50"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Try Again</span>
                  </button>
                )}

                {/* Show additional help for specific error types */}
                {errorType === AuthErrorType.NETWORK_ERROR && (
                  <p className="text-red-300 text-xs mt-2">
                    Check your internet connection and try again.
                  </p>
                )}

                {errorType === AuthErrorType.INVALID_CREDENTIALS && (
                  <p className="text-red-300 text-xs mt-2">
                    Please check your email and password. Contact support if you continue having issues.
                  </p>
                )}
              </motion.div>
            )}

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                <Mail className="inline w-4 h-4 mr-2" />
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                placeholder="flavio@bokenano.ch"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                <Lock className="inline w-4 h-4 mr-2" />
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 pr-12"
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-primary-800 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            {/* Forgot Password Link */}
            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-primary-400 hover:text-primary-300 text-sm underline transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center mt-6"
        >
          <p className="text-gray-500 text-xs">
            Professional building inspection services
          </p>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />
    </div>
  );
};

export default DemoLandingPage;