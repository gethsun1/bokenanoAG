import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, AlertCircle, CheckCircle, Send } from 'lucide-react';
import { useAuth, AuthErrorType, classifyAuthError } from '../../contexts/AuthContext';
import BokeNanoLogo from '../UI/BokeNanoLogo';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({ isOpen, onClose }) => {
  const { forgotPassword } = useAuth();
  const [email] = useState('flavio@bokenano.ch'); // Pre-filled and locked
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errorType, setErrorType] = useState<AuthErrorType | null>(null);
  const [success, setSuccess] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorType(null);
    setIsSubmitting(true);

    try {
      await forgotPassword(email);
      setSuccess(true);
      setRetryCount(0);
    } catch (error: any) {
      console.error('Forgot password failed:', error);
      
      const classifiedError = error.type ? error : classifyAuthError(error);
      setError(classifiedError.message);
      setErrorType(classifiedError.type);
      
      if (classifiedError.retryable) {
        setRetryCount(prev => prev + 1);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
    handleSubmit(fakeEvent);
  };

  const handleClose = () => {
    setError('');
    setErrorType(null);
    setSuccess(false);
    setRetryCount(0);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-gradient-to-br from-dark-900 to-dark-800 rounded-2xl p-8 max-w-md w-full border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8">
                  <BokeNanoLogo />
                </div>
                <h2 className="text-xl font-bold text-white">Reset Password</h2>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {success ? (
              /* Success State */
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Email Sent!</h3>
                <p className="text-gray-300 text-sm mb-6">
                  We've sent a password reset link to <strong>{email}</strong>. 
                  Please check your email and follow the instructions to reset your password.
                </p>
                <button
                  onClick={handleClose}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  Close
                </button>
              </motion.div>
            ) : (
              /* Form State */
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="text-center mb-6">
                  <p className="text-gray-300 text-sm">
                    Enter your email address to receive a password reset link.
                  </p>
                </div>

                {/* Error Display */}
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
                    
                    {/* Retry button for retryable errors */}
                    {errorType && [AuthErrorType.NETWORK_ERROR, AuthErrorType.TIMEOUT_ERROR, AuthErrorType.DATABASE_ERROR].includes(errorType) && retryCount < 3 && (
                      <button
                        type="button"
                        onClick={handleRetry}
                        disabled={isSubmitting}
                        className="flex items-center space-x-2 text-red-300 hover:text-red-200 text-sm underline disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                        <span>Try Again</span>
                      </button>
                    )}
                  </motion.div>
                )}

                {/* Email Field */}
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    <Mail className="inline w-4 h-4 mr-2" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white cursor-not-allowed opacity-75"
                    placeholder="Administrator email"
                  />
                  <p className="text-gray-400 text-xs mt-1">
                    Password reset is only available for the administrator account.
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-primary-800 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Sending Reset Link...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Send Reset Link</span>
                    </>
                  )}
                </button>

                {/* Cancel Button */}
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full text-gray-400 hover:text-white text-sm underline"
                >
                  Cancel
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ForgotPasswordModal;
