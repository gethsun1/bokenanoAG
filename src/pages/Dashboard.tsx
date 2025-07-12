import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FolderOpen, 
  FileText, 
  Clock, 
  Plus,
  TrendingUp,
  MapPin,
  Calendar,
  Euro,
  Users,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import GlowingCard from '../components/UI/GlowingCard';
import CreateProjectModal from '../components/Modals/CreateProjectModal';

const Dashboard: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // Mock data for projects
  const projects = [
    {
      id: '1',
      name: 'Luxury Hotel Zurich',
      projectNumber: 'BN-2024-001',
      clientName: 'Hotel Zurich AG',
      location: 'Zurich, Switzerland',
      status: 'in-progress',
      totalAmount: 8500,
      lastUpdate: '2024-01-15',
      buildingType: 'renovation',
      reportsCount: 3
    },
    {
      id: '2',
      name: 'Office Complex Basel',
      projectNumber: 'BN-2024-002',
      clientName: 'Basel Properties Ltd',
      location: 'Basel, Switzerland',
      status: 'completed',
      totalAmount: 12300,
      lastUpdate: '2024-01-10',
      buildingType: 'new',
      reportsCount: 8
    },
    {
      id: '3',
      name: 'Residential Building Bern',
      projectNumber: 'BN-2024-003',
      clientName: 'Bern Housing Co.',
      location: 'Bern, Switzerland',
      status: 'in-progress',
      totalAmount: 5200,
      lastUpdate: '2024-01-08',
      buildingType: 'old',
      reportsCount: 1
    },
    {
      id: '4',
      name: 'Shopping Center Geneva',
      projectNumber: 'BN-2024-004',
      clientName: 'Geneva Mall Ltd',
      location: 'Geneva, Switzerland',
      status: 'completed',
      totalAmount: 15600,
      lastUpdate: '2024-01-05',
      buildingType: 'renovation',
      reportsCount: 12
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'in-progress': return 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200';
      case 'draft': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'sent': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in-progress': return <AlertCircle className="h-4 w-4" />;
      case 'draft': return <Clock className="h-4 w-4" />;
      default: return <XCircle className="h-4 w-4" />;
    }
  };

  const getStatusText = (status: string) => {
    return t(`projects.status.${status.replace('-', '')}`);
  };

  const filteredProjects = projects.filter(project => {
    if (activeTab === 'all') return true;
    return project.status === activeTab;
  });

  const handleDeleteProject = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (project?.status === 'completed') {
      console.log('Deleting completed project:', projectId);
      // In real implementation, this would delete the project
    }
  };

  // Calculate stats
  const totalProjects = projects.length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const inProgressProjects = projects.filter(p => p.status === 'in-progress').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div 
        className="mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {t('dashboard.welcome')}, {user?.name}
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          {user?.role === 'inspector' 
            ? 'Manage your building inspections and reports'
            : 'View your inspection reports and project updates'
          }
        </p>
      </motion.div>

      {/* Quick Stats - Small section showing number of projects to complete */}
      <motion.div 
        className="mb-8"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <GlowingCard intensity="medium">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-500">{inProgressProjects}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">To Complete</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">{completedProjects}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-500">{totalProjects}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Projects</div>
                </div>
              </div>
              
              {user?.role === 'inspector' && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCreateProject(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                  style={{
                    boxShadow: '0 0 20px rgba(0, 150, 136, 0.4)'
                  }}
                >
                  <Plus className="h-4 w-4" />
                  <span>{t('projects.new')}</span>
                </motion.button>
              )}
            </div>
          </div>
        </GlowingCard>
      </motion.div>

      {/* Projects Tabs */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <GlowingCard intensity="high">
          <div className="p-6">
            {/* Tab Navigation */}
            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
              <nav className="flex space-x-8">
                {[
                  { id: 'all', label: 'All Projects', count: totalProjects },
                  { id: 'in-progress', label: 'In Progress', count: inProgressProjects },
                  { id: 'completed', label: 'Completed', count: completedProjects }
                ].map((tab) => (
                  <motion.button
                    key={tab.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-all ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      activeTab === tab.id 
                        ? 'bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                    }`}>
                      {tab.count}
                    </span>
                  </motion.button>
                ))}
              </nav>
            </div>

            {/* Projects List */}
            <div className="space-y-4">
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {project.name}
                        </h3>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          #{project.projectNumber}
                        </span>
                        <span className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                          {getStatusIcon(project.status)}
                          <span>{getStatusText(project.status)}</span>
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 dark:text-gray-300">
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4" />
                          <span>{project.clientName}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-4 w-4" />
                          <span>{project.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Euro className="h-4 w-4" />
                          <span>CHF {project.totalAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FileText className="h-4 w-4" />
                          <span>{project.reportsCount} reports</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                        title="View Project"
                      >
                        <Eye className="h-4 w-4" />
                      </motion.button>
                      {user?.role === 'inspector' && (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            title="Edit Project"
                          >
                            <Edit className="h-4 w-4" />
                          </motion.button>
                          {project.status === 'completed' && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleDeleteProject(project.id)}
                              className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                              title="Delete Completed Project"
                            >
                              <Trash2 className="h-4 w-4" />
                            </motion.button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}

              {filteredProjects.length === 0 && (
                <div className="text-center py-12">
                  <FolderOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No projects found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {activeTab === 'all' ? 'Create your first project to get started.' : `No ${activeTab.replace('-', ' ')} projects.`}
                  </p>
                </div>
              )}
            </div>
          </div>
        </GlowingCard>
      </motion.div>

      {/* Modals */}
      <CreateProjectModal 
        isOpen={showCreateProject} 
        onClose={() => setShowCreateProject(false)} 
      />
    </div>
  );
};

export default Dashboard;