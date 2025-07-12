import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft,
  FileText, 
  Download, 
  Eye, 
  Calendar, 
  MessageSquare,
  Search,
  Filter
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import GlowingCard from '../components/UI/GlowingCard';

interface Report {
  id: string;
  projectName: string;
  reportNumber: string;
  createdDate: string;
  status: 'draft' | 'finalized' | 'sent';
  commentsCount: number;
}

const ClientReports: React.FC = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Mock reports data
  const reports: Report[] = [
    {
      id: '1',
      projectName: 'Office Building Inspection',
      reportNumber: 'FBO-2024-0001-R01',
      createdDate: '2024-01-15',
      status: 'sent',
      commentsCount: 2
    },
    {
      id: '2',
      projectName: 'Warehouse Assessment',
      reportNumber: 'FBO-2024-0002-R01',
      createdDate: '2024-01-10',
      status: 'sent',
      commentsCount: 0
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'finalized': return 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200';
      case 'sent': return 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200';
      case 'draft': return 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.reportNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewReport = (reportId: string) => {
    window.location.href = `/report-viewer?reportId=${reportId}`;
  };

  const handleDownloadReport = (reportId: string, language: 'de' | 'en') => {
    console.log(`Downloading ${language} report:`, reportId);
  };

  const handleBack = () => {
    window.history.back();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div 
        className="mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center space-x-4 mb-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBack}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </motion.button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              My Reports
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              View and download your inspection reports
            </p>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4" data-tour="report-filters">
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
              <option value="all">All Reports</option>
              <option value="sent">Sent</option>
              <option value="finalized">Finalized</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Reports List */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <div className="space-y-4">
          {filteredReports.length > 0 ? (
            filteredReports.map((report, index) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
              >
                <GlowingCard intensity="medium">
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                      <div className="mb-4 sm:mb-0">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                          {report.projectName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            #{report.reportNumber}
                          </span>
                          <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                            <span className="capitalize">{report.status}</span>
                          </span>
                          <span className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(report.createdDate).toLocaleDateString()}</span>
                          </span>
                          {report.commentsCount > 0 && (
                            <span className="flex items-center space-x-1 text-sm text-primary-600 dark:text-primary-400">
                              <MessageSquare className="h-4 w-4" />
                              <span>{report.commentsCount} comments</span>
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleViewReport(report.id)}
                          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                          <span>View</span>
                        </motion.button>
                        
                        <div className="flex space-x-1">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDownloadReport(report.id, 'de')}
                            className="flex items-center space-x-1 px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                            title="Download German Version"
                          >
                            <Download className="h-4 w-4" />
                            <span className="text-sm">DE</span>
                          </motion.button>
                          
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDownloadReport(report.id, 'en')}
                            className="flex items-center space-x-1 px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                            title="Download English Version"
                          >
                            <Download className="h-4 w-4" />
                            <span className="text-sm">EN</span>
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlowingCard>
              </motion.div>
            ))
          ) : (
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
                  : 'You don\'t have any reports yet. They will appear here once the inspector sends them.'
                }
              </p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ClientReports;