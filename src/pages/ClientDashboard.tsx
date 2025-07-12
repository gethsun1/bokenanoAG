import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building, 
  MapPin, 
  Calendar, 
  Eye, 
  Download,
  FileText,
  Plus,
  Receipt,
  ChevronRight,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import GlowingCard from '../components/UI/GlowingCard';
import CreateProjectModal from '../components/Modals/ClientCreateProjectModal';

const ClientDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const [showCreateProject, setShowCreateProject] = useState(false);

  // Mock data for client projects
  const projects = [
    {
      id: '1',
      name: 'Office Building Inspection',
      description: 'Comprehensive structural inspection of main office building',
      status: 'reportReady',
      address: 'Bahnhofstrasse 15, 8001 Zurich',
      inspectionDate: '2024-01-15',
      hasReport: true,
      hasInvoice: true,
      commentsCount: 2
    },
    {
      id: '2',
      name: 'Office Building Inspection',
      description: 'Comprehensive structural inspection of main office building',
      status: 'reportReady',
      address: 'Bahnhofstrasse 15, 8001 Zurich',
      inspectionDate: '2024-01-15',
      hasReport: true,
      hasInvoice: false,
      commentsCount: 2
    },
    {
      id: '3',
      name: 'Warehouse Assessment',
      description: 'Safety and compliance inspection of storage facility',
      status: 'inspectionOngoing',
      address: 'Industriestrasse 42, 4052 Basel',
      inspectionDate: '2024-01-20',
      hasReport: false,
      hasInvoice: false,
      commentsCount: 0
    },
    {
      id: '4',
      name: 'Residential Property Check',
      description: 'Pre-purchase inspection of residential property',
      status: 'awaitingSiteInfo',
      address: 'Pending address confirmation',
      inspectionDate: null,
      hasReport: false,
      hasInvoice: false,
      commentsCount: 0
    }
  ];

  // Count stats
  const totalProjects = projects.length;
  const reportsCount = projects.filter(p => p.hasReport).length;
  const invoicesCount = projects.filter(p => p.hasInvoice).length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'reportReady': return 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200';
      case 'inspectionOngoing': return 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200';
      case 'awaitingSiteInfo': return 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200';
      case 'completed': return 'bg-accent-100 text-accent-800 dark:bg-accent-900 dark:text-accent-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'reportReady': return <CheckCircle className="h-4 w-4" />;
      case 'inspectionOngoing': return <Clock className="h-4 w-4" />;
      case 'awaitingSiteInfo': return <AlertCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusText = (status: string) => {
    return t(`projects.status.${status}`);
  };

  const handleViewReport = (projectId: string) => {
    // Navigate to report viewer
    window.location.href = `/report-viewer?projectId=${projectId}`;
  };

  const handleViewInvoice = (projectId: string) => {
    // Navigate to invoice viewer
    window.location.href = `/invoices?projectId=${projectId}`;
  };

  const handleProvideSiteInfo = (projectId: string) => {
    // Navigate to site info form
    window.location.href = `/site-info?projectId=${projectId}`;
  };

  const handleDownloadReport = (projectId: string) => {
    // Download PDF report
    console.log('Downloading report for project:', projectId);
  };

  return (
    <div className="responsive-container py-6 sm:py-8 no-overflow">
      {/* Mobile-First Header */}
      <motion.div 
        className="mb-6 sm:mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="mobile-heading text-white">
          {t('dashboard.welcome')}, {profile?.full_name}
        </h1>
        <p className="text-sm sm:text-base text-gray-300 mt-1">
          {t('dashboard.projects')}
        </p>
      </motion.div>

      {/* Stats Overview */}
      <motion.div 
        className="mb-6 sm:mb-8"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <GlowingCard intensity="medium">
          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6 sm:space-x-10">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-400">{totalProjects}</div>
                  <div className="text-xs sm:text-sm text-gray-400 mt-1">Total Projects</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-success-400">{reportsCount}</div>
                  <div className="text-xs sm:text-sm text-gray-400 mt-1">Reports</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-400">{invoicesCount}</div>
                  <div className="text-xs sm:text-sm text-gray-400 mt-1">Invoices</div>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowCreateProject(true)}
                className="touch-button flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors shadow-lg"
              >
                <Plus className="h-4 w-4" />
                <span className="text-sm">New Project</span>
              </motion.button>
            </div>
          </div>
        </GlowingCard>
      </motion.div>

      {/* Mobile-Optimized Projects Grid */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
        data-tour="reports-section"
      >
        {projects.length > 0 ? (
          projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
            >
              <GlowingCard intensity="medium">
                <div className="p-4 sm:p-6">
                  {/* Project Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white mb-1 text-sm sm:text-base truncate">
                        {project.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-300 mb-3 line-clamp-2">
                        {project.description}
                      </p>
                    </div>
                    <span className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ml-2 flex-shrink-0 ${getStatusColor(project.status)}`}>
                      {getStatusIcon(project.status)}
                      <span className="hidden sm:inline">{getStatusText(project.status)}</span>
                    </span>
                  </div>

                  {/* Project Details */}
                  <div className="space-y-2 sm:space-y-3 mb-4">
                    <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-300">
                      <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="truncate">{project.address}</span>
                    </div>
                    
                    {project.inspectionDate && (
                      <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-300">
                        <Calendar className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                        <span>{new Date(project.inspectionDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  {/* Mobile-Optimized Action Buttons */}
                  <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
                    {project.status === 'awaitingSiteInfo' && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleProvideSiteInfo(project.id)}
                        className="touch-button flex items-center justify-center space-x-2 px-3 py-3 bg-warning-500 text-white rounded-xl hover:bg-warning-600 transition-colors text-xs sm:text-sm font-medium"
                      >
                        <Building className="h-4 w-4 flex-shrink-0" />
                        <span>{t('projects.provideSiteInfo')}</span>
                      </motion.button>
                    )}

                    {project.hasReport && (
                      <>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleViewReport(project.id)}
                          className="touch-button flex-1 flex items-center justify-center space-x-2 px-3 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors text-xs sm:text-sm font-medium"
                        >
                          <Eye className="h-4 w-4 flex-shrink-0" />
                          <span>{t('projects.viewReport')}</span>
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleDownloadReport(project.id)}
                          className="touch-button flex items-center justify-center px-3 py-3 border border-gray-600 text-gray-300 rounded-xl hover:bg-dark-700 transition-colors text-xs sm:text-sm"
                        >
                          <Download className="h-4 w-4" />
                        </motion.button>
                      </>
                    )}
                    
                    {project.hasInvoice && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleViewInvoice(project.id)}
                        className="touch-button flex items-center justify-center space-x-2 px-3 py-3 bg-accent-500 text-white rounded-xl hover:bg-accent-600 transition-colors text-xs sm:text-sm font-medium"
                      >
                        <Receipt className="h-4 w-4 flex-shrink-0" />
                        <span>View Invoice</span>
                      </motion.button>
                    )}

                    {project.status === 'inspectionOngoing' && (
                      <div className="flex-1 flex items-center justify-center px-3 py-3 bg-gray-700 text-gray-300 rounded-xl text-xs sm:text-sm">
                        <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                        <span>Inspection in Progress</span>
                      </div>
                    )}
                  </div>
                </div>
              </GlowingCard>
            </motion.div>
          ))
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-full"
          >
            <GlowingCard intensity="low">
              <div className="mobile-card text-center py-8 sm:py-12">
                <Building className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mb-4" />
                <h3 className="text-base sm:text-lg font-medium text-white mb-2">
                  {t('dashboard.noProjects')}
                </h3>
                <p className="text-sm sm:text-base text-gray-300">
                  {t('dashboard.noProjectsDesc')}
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCreateProject(true)}
                  className="mt-4 touch-button flex items-center justify-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors shadow-lg mx-auto"
                >
                  <Plus className="h-4 w-4" />
                  <span className="text-sm">Add First Project</span>
                </motion.button>
              </div>
            </GlowingCard>
          </motion.div>
        )}
      </motion.div>

      {/* Create Project Modal */}
      <CreateProjectModal 
        isOpen={showCreateProject} 
        onClose={() => setShowCreateProject(false)} 
      />
    </div>
  );
};

export default ClientDashboard;