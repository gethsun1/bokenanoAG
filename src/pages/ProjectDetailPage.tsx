import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft,
  Building2,
  Users,
  MapPin,
  Calendar,
  Hash,
  FileText,
  Plus,
  Eye,
  Edit,
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  Euro
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import GlowingCard from '../components/UI/GlowingCard';
import { useToast } from '../hooks/useToast';
import Toast from '../components/UI/Toast';

interface Report {
  id: string;
  title: string;
  status: 'draft' | 'completed' | 'sent';
  createdDate: string;
  sections: number;
  photos: number;
}

interface ProjectDetail {
  id: string;
  name: string;
  projectNumber: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  streetAddress: string;
  zipCode: string;
  location: string;
  buildingType: 'new' | 'old' | 'renovation';
  hotelRoom?: string;
  revenue: number;
  createdDate: string;
  lastUpdate: string;
  status: 'active' | 'completed' | 'draft' | 'in-progress';
  reports: Report[];
  transportClaims: {
    totalDistance: number;
    totalCost: number;
    totalHours: number;
    hourlyRate: number;
  };
}

const ProjectDetailPage: React.FC = () => {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const { toastState, hideToast, showSuccess } = useToast();

  // Mock project data - would come from URL params in real app
  const project: ProjectDetail = {
    id: '1',
    name: 'Luxury Hotel Zurich',
    projectNumber: 'FBO-2024-0001',
    clientName: 'Hotel Zurich AG',
    clientCompany: 'Hotel Zurich AG',
    clientEmail: 'manager@hotelzurich.ch',
    streetAddress: 'Bahnhofstrasse 15',
    zipCode: '8001',
    location: 'Zurich',
    buildingType: 'renovation',
    hotelRoom: 'Suite 101',
    revenue: 8500,
    createdDate: '2024-01-10',
    lastUpdate: '2024-01-15',
    status: 'in-progress',
    transportClaims: {
      totalDistance: 120,
      totalCost: 600,
      totalHours: 8.5,
      hourlyRate: 200
    },
    reports: [
      {
        id: '1',
        title: 'Initial Inspection Report',
        status: 'completed',
        createdDate: '2024-01-12',
        sections: 5,
        photos: 12
      },
      {
        id: '2',
        title: 'Follow-up Assessment',
        status: 'draft',
        createdDate: '2024-01-15',
        sections: 3,
        photos: 8
      }
    ]
  };

  const handleBack = () => {
    window.history.back();
  };

  const handleCreateReport = () => {
    // Navigate to report creation page
    window.location.href = `/project/${project.id}/report/new`;
  };

  const handleViewReport = (reportId: string) => {
    window.location.href = `/project/${project.id}/report/${reportId}`;
  };

  const handleEditReport = (reportId: string) => {
    window.location.href = `/project/${project.id}/report/${reportId}`;
  };
  
  const handleDownloadReport = (reportId: string) => {
    showSuccess('Report Downloaded', 'The report PDF has been generated and is downloading...');
  };
  
  const handleSendReport = (reportId: string) => {
    showSuccess('Report Sent', 'The report has been sent to the client successfully.');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200';
      case 'sent': return 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200';
      case 'draft': return 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'sent': return <Send className="h-4 w-4" />;
      case 'draft': return <Clock className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const draftReports = project.reports.filter(r => r.status === 'draft');
  const completedReports = project.reports.filter(r => r.status === 'completed' || r.status === 'sent');

  return (
    <div className="responsive-container py-6 sm:py-8 no-overflow">
      {/* Header with Back Button */}
      <motion.div 
        className="mb-6 sm:mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center space-x-4 mb-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBack}
            className="touch-button p-3 rounded-xl text-gray-300 hover:bg-dark-800 transition-all duration-200 shadow-sm border border-gray-700 flex-shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </motion.button>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-white truncate">
              {project.name}
            </h1>
            <p className="text-sm sm:text-base text-gray-300 mt-1">
              Project #{project.projectNumber}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Project Details Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-6 sm:mb-8"
      >
        <GlowingCard intensity="medium">
          <div className="p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold text-white mb-4 flex items-center space-x-2">
              <Building2 className="h-5 w-5 text-primary-500" />
              <span>Project Details</span>
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-400 uppercase tracking-wider">Client</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Users className="h-4 w-4 text-primary-500 flex-shrink-0" />
                    <div>
                      <div className="text-sm sm:text-base font-medium text-white">{project.clientCompany}</div>
                      <div className="text-xs sm:text-sm text-gray-300">{project.clientEmail}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-400 uppercase tracking-wider">Location</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <MapPin className="h-4 w-4 text-primary-500 flex-shrink-0" />
                    <div className="text-sm sm:text-base text-white">
                      {project.streetAddress}, {project.zipCode} {project.location}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-400 uppercase tracking-wider">Building Type</label>
                  <div className="text-sm sm:text-base text-white mt-1 capitalize">
                    {project.buildingType} Building
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-400 uppercase tracking-wider">Project Number</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Hash className="h-4 w-4 text-primary-500 flex-shrink-0" />
                    <div className="text-sm sm:text-base text-white">{project.projectNumber}</div>
                  </div>
                </div>

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-400 uppercase tracking-wider">Revenue</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Euro className="h-4 w-4 text-primary-500 flex-shrink-0" />
                    <div className="text-sm sm:text-base text-white">CHF {project.revenue.toLocaleString()}</div>
                  </div>
                </div>

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-400 uppercase tracking-wider">Last Updated</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Calendar className="h-4 w-4 text-primary-500 flex-shrink-0" />
                    <div className="text-sm sm:text-base text-white">
                      {new Date(project.lastUpdate).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {project.hotelRoom && (
                  <div>
                    <label className="text-xs sm:text-sm font-medium text-gray-400 uppercase tracking-wider">Hotel Room</label>
                    <div className="text-sm sm:text-base text-white mt-1">{project.hotelRoom}</div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Transport Claims Summary */}
            <div className="mt-6 p-4 bg-primary-900/20 border border-primary-800 rounded-lg">
              <h3 className="text-sm font-medium text-primary-400 mb-3">Transport & Time Summary</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-400">Distance</div>
                  <div className="text-white font-medium">{project.transportClaims.totalDistance} km</div>
                </div>
                <div>
                  <div className="text-gray-400">Transport Cost</div>
                  <div className="text-white font-medium">CHF {project.transportClaims.totalCost}</div>
                </div>
                <div>
                  <div className="text-gray-400">Hours Worked</div>
                  <div className="text-white font-medium">{project.transportClaims.totalHours} hours</div>
                </div>
                <div>
                  <div className="text-gray-400">Labor Cost</div>
                  <div className="text-white font-medium">CHF {(project.transportClaims.totalHours * project.transportClaims.hourlyRate).toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>
        </GlowingCard>
      </motion.div>

      {/* Reports Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <GlowingCard intensity="high">
          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg sm:text-xl font-semibold text-white flex items-center space-x-2">
                <FileText className="h-5 w-5 text-primary-500" />
                <span>Reports</span>
              </h2>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCreateReport}
                className="touch-button flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors shadow-lg"
              >
                <Plus className="h-4 w-4" />
                <span className="text-sm sm:text-base">New Report</span>
              </motion.button>
            </div>

            {/* Draft Reports */}
            {draftReports.length > 0 && (
              <div className="mb-6">
                <h3 className="text-base sm:text-lg font-medium text-warning-400 mb-3">
                  Draft Reports ({draftReports.length})
                </h3>
                <div className="space-y-3">
                  {draftReports.map((report) => (
                    <div key={report.id} className="p-4 bg-warning-900/20 border border-warning-800 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium text-white text-sm sm:text-base truncate">{report.title}</h4>
                            <span className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                              {getStatusIcon(report.status)}
                              <span className="capitalize">{report.status}</span>
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-xs sm:text-sm text-gray-300">
                            <span>{report.sections} sections</span>
                            <span>{report.photos} photos</span>
                            <span>Created {new Date(report.createdDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleEditReport(report.id)}
                            className="touch-button p-2 text-warning-400 hover:bg-warning-900/30 rounded-lg transition-colors"
                            title="Edit Draft"
                          >
                            <Edit className="h-4 w-4" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Completed Reports */}
            {completedReports.length > 0 && (
              <div className="mb-4">
                <h3 className="text-base sm:text-lg font-medium text-success-400 mb-3">
                  Completed Reports ({completedReports.length})
                </h3>
                <div className="space-y-3">
                  {completedReports.map((report) => (
                    <div key={report.id} className="p-4 bg-success-900/20 border border-success-800 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium text-white text-sm sm:text-base truncate">{report.title}</h4>
                            <span className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                              {getStatusIcon(report.status)}
                              <span className="capitalize">{report.status}</span>
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-xs sm:text-sm text-gray-300">
                            <span>{report.sections} sections</span>
                            <span>{report.photos} photos</span>
                            <span>Created {new Date(report.createdDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleViewReport(report.id)}
                            className="touch-button p-2 text-success-400 hover:bg-success-900/30 rounded-lg transition-colors"
                            title="View Report"
                          >
                            <Eye className="h-4 w-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDownloadReport(report.id)}
                            className="touch-button p-2 text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"
                            title="Download PDF"
                          >
                            <Download className="h-4 w-4" />
                          </motion.button>
                          {report.status === 'completed' && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleSendReport(report.id)}
                              className="touch-button p-2 text-primary-400 hover:bg-primary-900/30 rounded-lg transition-colors"
                              title="Send to Client"
                            >
                              <Send className="h-4 w-4" />
                            </motion.button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {project.reports.length === 0 && (
              <div className="text-center py-8 sm:py-12">
                <FileText className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mb-4" />
                <h3 className="text-base sm:text-lg font-medium text-white mb-2">
                  No reports yet
                </h3>
                <p className="text-sm sm:text-base text-gray-300 mb-6">
                  Create your first inspection report for this project
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCreateReport}
                  className="touch-button flex items-center space-x-2 px-6 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors mx-auto"
                >
                  <Plus className="h-5 w-5" />
                  <span>Create First Report</span>
                </motion.button>
              </div>
            )}
          </div>
        </GlowingCard>
      </motion.div>
      
      {/* Toast Notifications */}
      <Toast
        isVisible={toastState.isVisible}
        onClose={hideToast}
        type={toastState.type}
        title={toastState.title}
        message={toastState.message}
        duration={toastState.duration}
      />
    </div>
  );
};

export default ProjectDetailPage;