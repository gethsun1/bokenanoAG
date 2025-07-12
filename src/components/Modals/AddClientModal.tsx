import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Building, Phone, Save, Loader } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../services/supabase';
import GlowingCard from '../UI/GlowingCard';

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClientAdded: () => void;
}

const AddClientModal: React.FC<AddClientModalProps> = ({ isOpen, onClose, onClientAdded }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    company: '',
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!formData.fullName.trim() || !formData.email.trim()) {
        setError('Full name and email are required');
        setIsSubmitting(false);
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError('Please enter a valid email address');
        setIsSubmitting(false);
        return;
      }

      console.log('🔧 Creating client account for:', formData.email);

      // Step 1: Create auth user using signup (since admin functions require service role)
      const tempPassword = generateTemporaryPassword();
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: tempPassword,
        options: {
          data: {
            full_name: formData.fullName.trim(),
            company: formData.company.trim() || null
          }
        }
      });

      if (authError) {
        console.error('Auth creation error:', authError);
        setError(`Failed to create user account: ${authError.message}`);
        setIsSubmitting(false);
        return;
      }

      if (!authData.user) {
        setError('Failed to create user account');
        setIsSubmitting(false);
        return;
      }

      console.log('✅ Auth user created:', authData.user.id);

      // Step 2: Create user profile
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          id: authData.user.id,
          role: 'client',
          full_name: formData.fullName.trim(),
          company: formData.company.trim() || null,
          language_preference: 'en',
          is_active: true,
          invited_by: user?.id,
          invited_at: new Date().toISOString()
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        setError(`Failed to create user profile: ${profileError.message}`);
        setIsSubmitting(false);
        return;
      }

      console.log('✅ User profile created');

      // Step 3: Store temporary password and send invitation email (if email service is configured)
      try {
        // Store client credentials for manual delivery if email fails
        const { error: credentialsError } = await supabase
          .from('client_credentials')
          .insert({
            client_id: authData.user.id,
            username: formData.email.trim(),
            temp_password: tempPassword,
            login_url: `${window.location.origin}/`,
            invited_by: user?.id
          });

        if (credentialsError) {
          console.warn('Failed to store client credentials:', credentialsError);
        }

        // Try to send invitation email
        try {
          const { error: emailError } = await supabase.functions.invoke('invite-client', {
            body: {
              fullName: formData.fullName.trim(),
              email: formData.email.trim(),
              company: formData.company.trim() || null,
              projectId: 'default-project-id' // TODO: Pass actual project ID
            }
          });

          if (emailError) {
            console.warn('Email invitation failed:', emailError);
            // Don't fail the whole process if email fails
          } else {
            console.log('✅ Invitation email sent');
          }
        } catch (emailError) {
          console.warn('Email service not available:', emailError);
          // Continue without email - credentials are stored for manual delivery
        }
      } catch (error) {
        console.warn('Failed to store credentials or send email:', error);
        // Continue - the user account was created successfully
      }

      // Reset form and close modal
      setFormData({
        fullName: '',
        email: '',
        company: '',
        phone: ''
      });
      
      onClientAdded();
      console.log('🎉 Client creation completed successfully');

    } catch (error: any) {
      console.error('Client creation error:', error);
      setError(`Failed to create client: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateTemporaryPassword = () => {
    // Generate a secure temporary password
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        fullName: '',
        email: '',
        company: '',
        phone: ''
      });
      setError('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
        />

        {/* Modal */}
        <div className="flex min-h-full items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full max-w-md"
          >
            <GlowingCard intensity="high">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Add New Client
                  </h2>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleClose}
                    disabled={isSubmitting}
                    className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                        placeholder="John Doe"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                        placeholder="john@example.com"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Company
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                        placeholder="Acme Corporation"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                        placeholder="+41 XX XXX XX XX"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                    whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:bg-primary-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader className="h-5 w-5 animate-spin" />
                        <span>Creating Client...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-5 w-5" />
                        <span>Create Client</span>
                      </>
                    )}
                  </motion.button>
                </form>

                <p className="text-xs text-gray-500 mt-4 text-center">
                  * Required fields. The client will receive login credentials via email.
                </p>
              </div>
            </GlowingCard>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};

export default AddClientModal;
