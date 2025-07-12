import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Building, MapPin, Hash, Send, Euro, Calendar, Phone } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import GlowingCard from '../UI/GlowingCard';

interface AdminCreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminCreateProjectModal: React.FC<AdminCreateProjectModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const [step, setStep] = useState(1); // 1: Client Registration, 2: Project Details
  const [clientData, setClientData] = useState({
    fullName: '',
    email: '',
    company: '',
    phone: ''
  });
  const [projectData, setProjectData] = useState({
    name: '',
    projectNumber: '',
    streetAddress: '',
    zipCode: '',
    location: '',
    buildingType: 'new' as 'new' | 'old' | 'renovation',
    hotelRoom: '',
    budget: 0,
    startDate: new Date().toISOString().split('T')[0]
  });
  const [generatedCredentials, setGeneratedCredentials] = useState<{username: string, password: string} | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Generate login credentials
    const username = clientData.email;
    const password = Math.random().toString(36).slice(-8);
    setGeneratedCredentials({ username, password });
    setStep(2);
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      // Import services
      const { ProjectService } = await import('../../services/projects');
      const { AuthService } = await import('../../services/auth');
      const { supabase } = await import('../../services/supabase');

      // Get current admin user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Not authenticated');
      }

      // Step 1: Create client account
      const tempPassword = generateTemporaryPassword();
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: clientData.email.trim(),
        password: tempPassword,
        options: {
          data: {
            full_name: clientData.fullName.trim(),
            company: clientData.company.trim() || null
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create client account');

      // Step 2: Create user profile
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          id: authData.user.id,
          role: 'client',
          full_name: clientData.fullName.trim(),
          company: clientData.company.trim() || null,
          language_preference: 'en',
          is_active: true,
          invited_by: user.id,
          invited_at: new Date().toISOString()
        });

      if (profileError) throw profileError;

      // Step 3: Create project
      const projectCreateData = {
        name: projectData.name.trim(),
        client_name: clientData.fullName.trim(),
        client_email: clientData.email.trim(),
        client_company: clientData.company.trim() || null,
        street_address: projectData.streetAddress.trim(),
        zip_code: projectData.zipCode.trim(),
        city: projectData.location.trim(),
        building_type: projectData.buildingType,
        hotel_room: projectData.hotelRoom.trim() || null,
        budget: projectData.budget || null,
        admin_id: user.id,
        client_id: authData.user.id,
        status: 'draft'
      };

      const createdProject = await ProjectService.createProject(projectCreateData);

      // Step 4: Store client credentials
      try {
        const { error: credentialsError } = await supabase
          .from('client_credentials')
          .insert({
            client_id: authData.user.id,
            username: clientData.email.trim(),
            temp_password: tempPassword,
            login_url: `${window.location.origin}/`,
            invited_by: user.id
          });

        if (credentialsError) {
          console.warn('Failed to store client credentials:', credentialsError);
        }
      } catch (error) {
        console.warn('Credentials storage failed:', error);
      }

      console.log('✅ Project created successfully:', createdProject.project_number);

      // Reset form and close modal
      setStep(1);
      setClientData({ fullName: '', email: '', company: '', phone: '' });
      setProjectData({
        name: '',
        projectNumber: '',
        streetAddress: '',
        zipCode: '',
        location: '',
        buildingType: 'new',
        hotelRoom: '',
        budget: 0,
        startDate: new Date().toISOString().split('T')[0]
      });
      setGeneratedCredentials(null);
      onClose();

      // Refresh the page to show new project
      window.location.reload();

    } catch (error: any) {
      console.error('Project creation error:', error);
      setError(`Failed to create project: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateTemporaryPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <GlowingCard intensity="high">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {step === 1 ? 'Register Client' : 'Create Project'}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {step === 1 ? 'Step 1: Register client and generate credentials' : 'Step 2: Create project details'}
                    </p>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Phone Number (Optional)
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="tel"
                          value={clientData.phone}
                          onChange={(e) => setClientData({ ...clientData, phone: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="+41 79 123 45 67"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Budget (CHF)
                      </label>
                      <div className="relative">
                        <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="number"
                          value={projectData.budget}
                          onChange={(e) => setProjectData({ ...projectData, budget: parseFloat(e.target.value) || 0 })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="5000"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Start Date
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="date"
                          value={projectData.startDate}
                          onChange={(e) => setProjectData({ ...projectData, startDate: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>

                {/* Step 1: Client Registration */}
                {step === 1 && (
                  <form onSubmit={handleClientSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Client Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="text"
                          required
                          value={clientData.fullName}
                          onChange={(e) => setClientData({ ...clientData, fullName: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="Max Mustermann"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Client Email
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="email"
                          required
                          value={clientData.email}
                          onChange={(e) => setClientData({ ...clientData, email: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="max@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Company Name (Optional)
                      </label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="text"
                          value={clientData.company}
                          onChange={(e) => setClientData({ ...clientData, company: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="Company AG"
                        />
                      </div>
                    </div>

                    <div className="flex space-x-3 pt-4">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onClose}
                        className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                      >
                        Cancel
                      </motion.button>
                      <motion.button
                        type="submit"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 px-4 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                      >
                        Continue
                      </motion.button>
                    </div>
                  </form>
                )}

                {/* Step 2: Project Details */}
                {step === 2 && (
                  <form onSubmit={handleProjectSubmit} className="space-y-6">
                    {/* Generated Credentials Display */}
                    {generatedCredentials && (
                      <div className="p-4 bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg">
                        <h3 className="font-medium text-success-800 dark:text-success-200 mb-2 flex items-center space-x-2">
                          <Send className="h-4 w-4" />
                          <span>Client Login Credentials Generated</span>
                        </h3>
                        <div className="text-sm text-success-700 dark:text-success-300 space-y-1">
                          <div>Email: {generatedCredentials.username}</div>
                          <div>Password: {generatedCredentials.password}</div>
                          <p className="text-xs mt-2 opacity-80">
                            These credentials will be sent to the client via email invitation.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Project Name
                        </label>
                        <input
                          type="text"
                          required
                          value={projectData.name}
                          onChange={(e) => setProjectData({ ...projectData, name: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="Luxury Hotel Inspection"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Project Number
                        </label>
                        <div className="relative">
                          <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                          <input
                            type="text"
                            value={projectData.projectNumber}
                            onChange={(e) => setProjectData({ ...projectData, projectNumber: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                            placeholder="BN-2024-001"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Street Address
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="text"
                          required
                          value={projectData.streetAddress}
                          onChange={(e) => setProjectData({ ...projectData, streetAddress: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="Bahnhofstrasse 1"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          ZIP Code
                        </label>
                        <input
                          type="text"
                          required
                          value={projectData.zipCode}
                          onChange={(e) => setProjectData({ ...projectData, zipCode: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="8001"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          City
                        </label>
                        <input
                          type="text"
                          required
                          value={projectData.location}
                          onChange={(e) => setProjectData({ ...projectData, location: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="Zurich"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Building Type
                        </label>
                        <select
                          value={projectData.buildingType}
                          onChange={(e) => setProjectData({ ...projectData, buildingType: e.target.value as 'new' | 'old' | 'renovation' })}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                        >
                          <option value="new">New Building</option>
                          <option value="old">Old Building</option>
                          <option value="renovation">Renovation</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Hotel Room (Optional)
                        </label>
                        <input
                          type="text"
                          value={projectData.hotelRoom}
                          onChange={(e) => setProjectData({ ...projectData, hotelRoom: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="Room 101"
                        />
                      </div>
                    </div>

                    <div className="flex space-x-3 pt-4">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleBack}
                        className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                      >
                        Back
                      </motion.button>
                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isSubmitting ? (
                          <>
                            <motion.div 
                              className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            />
                            <span>Creating Project...</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            <span>Create Project & Send Invitation</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                )}
              </div>
            </GlowingCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AdminCreateProjectModal;