import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Building2, 
  Users,
  MapPin,
  Calendar,
  ChevronRight,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Euro
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import GlowingCard from '../components/UI/GlowingCard';
import CreateProjectModal from '../components/Modals/CreateProjectModal';

interface Project {
  id: string;
  name: string;
  projectNumber: string;
  clientName: string;
  clientCompany?: string;
  location: string;
  status: 'active' | 'completed' | 'draft' | 'in-progress';
  revenue: number;
  lastUpdate: string;
  reportsCount: number;
  draftReportsCount: number;
}

const AdminDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { ProjectService } = await import('../services/projects');
      const projectsData = await ProjectService.getAdminProjects(user.id);

      // Transform data to match interface
      const transformedProjects = projectsData.map(project => ({
        id: project.id,
        name: project.name,
        projectNumber: project.project_number,
        clientName: project.client_name,
        clientCompany: project.client_company || project.client_name,
        location: `${project.city}, Switzerland`,
        status: project.status as 'active' | 'completed' | 'draft' | 'in-progress',
        revenue: project.budget || 0,
        lastUpdate: project.updated_at.split('T')[0],
        reportsCount: 0, // Will be populated by reports query
        draftReportsCount: 0
      }));

      setProjects(transformedProjects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      // Fallback to mock data if database fails
      setProjects(mockProjects);
    } finally {
      setLoading(false);
    }
  };

  // Mock projects data as fallback
  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Luxury Hotel Zurich',
      projectNumber: 'FBO-2024-0001',
      clientName: 'Hotel Zurich AG',
      clientCompany: 'Hotel Zurich AG',
      location: 'Zurich, Switzerland',
      status: 'in-progress',
      revenue: 8500,
      lastUpdate: '2024-01-15',
      reportsCount: 3,
      draftReportsCount: 1
    },
    {
      id: '2',
      name: 'Office Complex Basel',
      projectNumber: 'FBO-2024-0002',
      clientName: 'Basel Properties Ltd',
      clientCompany: 'Basel Properties Ltd',
      location: 'Basel, Switzerland',
      status: 'completed',
      revenue: 12300,
      lastUpdate: '2024-01-10',
      reportsCount: 8,
      draftReportsCount: 0
    },
    {
      id: '3',
      name: 'Residential Building Bern',
      projectNumber: 'FBO-2024-0003',
      clientName: 'Bern Housing Co.',
      clientCompany: 'Bern Housing Co.',
      location: 'Bern, Switzerland',
      status: 'in-progress',
      revenue: 5200,
      lastUpdate: '2024-01-08',
      reportsCount: 1,
      draftReportsCount: 2
    },
    {
      id: '4',
      name: 'Shopping Center Geneva',
      projectNumber: 'FBO-2024-0004',
      clientName: 'Geneva Mall Ltd',
      clientCompany: 'Geneva Mall Ltd',
      location: 'Geneva, Switzerland',
      status: 'completed',
      revenue: 15600,
      lastUpdate: '2024-01-05',
      reportsCount: 12,
      draftReportsCount: 0
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200';
      case 'in-progress': return 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200';
      case 'draft': return 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in-progress': return <Clock className="h-4 w-4" />;
      case 'draft': return <AlertCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusText = (status: string) => {
    return t(`projects.status.${status.replace('-', '')}`);
  };

  const handleProjectClick = (projectId: string) => {
    // Navigate to project detail page
    window.location.href = `/project/${projectId}`;
  };

  // Calculate summary stats
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'in-progress' || p.status === 'active').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const totalRevenue = projects.reduce((sum, project) => sum + project.revenue, 0);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-300 rounded"></div>
            ))}
          </div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="responsive-container py-6 sm:py-8 no-overflow">
      {/* Clean Header */}
      <motion.div 
        className="mb-6 sm:mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Welcome back, {profile?.full_name}
            </h1>
            <p className="text-sm sm:text-base text-gray-300">
              Manage your building inspection projects
            </p>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateProject(true)}
            className="touch-button flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors w-full sm:w-auto shadow-lg"
            data-tour="create-project-btn"
          >
            <Plus className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm sm:text-base font-medium">New Project</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Summary Count - Clean and Simple */}
      <motion.div 
        className="mb-6 sm:mb-8"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <GlowingCard intensity="medium">
          <div className="p-4 sm:p-6" data-tour="project-summary">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-4 sm:space-x-8">
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-bold text-primary-400">{activeProjects}</div>
                  <div className="text-xs sm:text-sm text-gray-400 mt-1">Active Projects</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-bold text-success-400">{completedProjects}</div>
                  <div className="text-xs sm:text-sm text-gray-400 mt-1">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-400">{totalProjects}</div>
                  <div className="text-xs sm:text-sm text-gray-400 mt-1">Total Projects</div>
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-accent-400">CHF {totalRevenue.toLocaleString()}</div>
                <div className="text-xs sm:text-sm text-gray-400 mt-1">Total Revenue</div>
              </div>
            </div>
          </div>
        </GlowingCard>
      </motion.div>

      {/* Projects Grid - 2 Cards Per Row */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6" data-tour="project-grid">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              onClick={() => handleProjectClick(project.id)}
              className="cursor-pointer"
            >
              <GlowingCard intensity="low">
                <motion.div 
                  className="p-4 sm:p-6 h-full"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  {/* Project Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white text-base sm:text-lg mb-1 truncate">
                        {project.name}
                      </h3>
                      <p className="text-sm text-gray-300 truncate">
                        {project.clientCompany || project.clientName}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                      <span className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                        {getStatusIcon(project.status)}
                        <span>{getStatusText(project.status)}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>

                  {/* Project Details */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-300">
                      <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="truncate">{project.location}</span>
                    </div>
                                        
                    <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-300">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span>Updated {new Date(project.lastUpdate).toLocaleDateString()}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-300">
                      <Euro className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span>Revenue: CHF {project.revenue.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Reports Summary */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-700">
                    <div className="flex items-center space-x-4 text-xs sm:text-sm">
                      {project.reportsCount > 0 && (
                        <div className="flex items-center space-x-1 text-success-400">
                          <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span>{project.reportsCount} completed</span>
                        </div>
                      )}
                      {project.draftReportsCount > 0 && (
                        <div className="flex items-center space-x-1 text-warning-400">
                          <FileText className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span>{project.draftReportsCount} draft{project.draftReportsCount > 1 ? 's' : ''}</span>
                        </div>
                      )}
                      {project.reportsCount === 0 && project.draftReportsCount === 0 && (
                        <span className="text-gray-500">No reports yet</span>
                      )}
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      Tap to open
                    </div>
                  </div>
                </motion.div>
              </GlowingCard>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {projects.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <GlowingCard intensity="low">
              <div className="p-8 sm:p-12">
                <Building2 className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mb-4" />
                <h3 className="text-lg sm:text-xl font-medium text-white mb-2">
                  No projects yet
                </h3>
                <p className="text-sm sm:text-base text-gray-300 mb-6">
                  Create your first inspection project to get started
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCreateProject(true)}
                  className="touch-button flex items-center justify-center space-x-2 px-6 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors mx-auto"
                >
                  <Plus className="h-5 w-5" />
                  <span>Create First Project</span>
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

export default AdminDashboard;