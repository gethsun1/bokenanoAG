import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Eye,
  Download,
  Send,
  Calendar,
  User,
  MapPin,
  Filter,
  Search,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../services/supabase';
import GlowingCard from '../components/UI/GlowingCard';

interface Report {
  id: string;
  project_id: string;
  report_number: string;
  title: string;
  inspection_date: string;
  status: 'draft' | 'completed' | 'sent';
  total_sections: number;
  total_photos: number;
  created_at: string;
  updated_at: string;
  finalized_at?: string;
  sent_at?: string;
  // Joined data
  project?: {
    name: string;
    client_name: string;
    street_address: string;
    city: string;
    zip_code: string;
  };
}

const AdminReports: React.FC = () => {
  const { t } = useLanguage();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);

      const { data: reportsData, error } = await supabase
        .from('reports')
        .select(`
          *,
          project:projects(
            name,
            client_name,
            street_address,
            city,
            zip_code
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching reports:', error);
        return;
      }

      setReports(reportsData || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  // If no real reports exist, show mock data for demonstration
  const mockReports: Report[] = [
    {
      id: '1',
      project_id: 'proj-1',
      report_number: 'BN-2024-001',
      title: 'Building Inspection Report',
      inspection_date: '2024-01-15',
      status: 'completed',
      total_sections: 8,
      total_photos: 24,
      created_at: '2024-01-15T10:00:00Z',
      updated_at: '2024-01-15T16:00:00Z',
      finalized_at: '2024-01-15T16:00:00Z',
      project: {
        name: 'Luxury Hotel Zurich',
        client_name: 'Hotel Zurich AG',
        street_address: 'Bahnhofstrasse 15',
        city: 'Zurich',
        zip_code: '8001'
      }
    },
    {
      id: '2',
      project_id: 'proj-2',
      report_number: 'BN-2024-002',
      title: 'Office Complex Inspection',
      inspection_date: '2024-01-12',
      status: 'sent',
      total_sections: 12,
      total_photos: 36,
      created_at: '2024-01-12T09:00:00Z',
      updated_at: '2024-01-12T17:00:00Z',
      finalized_at: '2024-01-12T17:00:00Z',
      sent_at: '2024-01-13T08:00:00Z',
      project: {
        name: 'Office Complex Basel',
        client_name: 'Basel Properties Ltd',
        street_address: 'Industriestrasse 42',
        city: 'Basel',
        zip_code: '4052'
      }
    },
    {
      id: '3',
      project_id: 'proj-3',
      report_number: 'BN-2024-003',
      title: 'Residential Building Assessment',
      inspection_date: '2024-01-10',
      status: 'draft',
      total_sections: 4,
      total_photos: 12,
      created_at: '2024-01-10T11:00:00Z',
      updated_at: '2024-01-10T15:00:00Z',
      project: {
        name: 'Residential Building Bern',
        client_name: 'Bern Housing Co.',
        street_address: 'Waisenhausplatz 30',
        city: 'Bern',
        zip_code: '3011'
      }
    }
  ];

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

  // Use real reports if available, otherwise show mock data
  const displayReports = reports.length > 0 ? reports : mockReports;

  const filteredReports = displayReports.filter(report => {
    const projectName = report.project?.name || report.title;
    const clientName = report.project?.client_name || '';
    const reportNumber = report.report_number;

    const matchesSearch = projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reportNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewReport = (reportId: string) => {
    console.log('Viewing report:', reportId);
  };

  const handleDownloadReport = (reportId: string) => {
    console.log('Downloading report:', reportId);
  };

  const handleSendReport = (reportId: string) => {
    console.log('Sending report:', reportId);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        className="mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {t('reports.title')}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Manage and review all inspection reports
            </p>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white appearance-none"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="completed">Completed</option>
              <option value="sent">Sent</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Reports Grid */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {filteredReports.map((report, index) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
          >
            <GlowingCard intensity="medium">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {report.project?.name || report.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      #{report.report_number}
                    </p>
                  </div>
                  <span className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                    {getStatusIcon(report.status)}
                    <span className="capitalize">{report.status}</span>
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                    <User className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{report.project?.client_name || 'Unknown Client'}</span>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">
                      {report.project ?
                        `${report.project.street_address}, ${report.project.zip_code} ${report.project.city}` :
                        'Address not available'
                      }
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                    <Calendar className="h-4 w-4 flex-shrink-0" />
                    <span>{new Date(report.inspection_date || report.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                    <span>{report.total_sections} sections</span>
                    <span>{report.total_photos} photos</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleViewReport(report.id)}
                    className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm"
                  >
                    <Eye className="h-4 w-4" />
                    <span>View</span>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleDownloadReport(report.id)}
                    className="flex items-center justify-center px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors text-sm"
                  >
                    <Download className="h-4 w-4" />
                  </motion.button>

                  {report.status === 'completed' && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSendReport(report.id)}
                      className="flex items-center justify-center px-3 py-2 bg-success-500 text-white rounded-lg hover:bg-success-600 transition-colors text-sm"
                    >
                      <Send className="h-4 w-4" />
                    </motion.button>
                  )}
                </div>
              </div>
            </GlowingCard>
          </motion.div>
        ))}
      </motion.div>

      {/* Empty State */}
      {filteredReports.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No reports found
          </h3>
          <p className="text-gray-600 dark:text-gray-300">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Create your first inspection report to get started.'
            }
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default AdminReports;