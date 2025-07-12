import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Download, 
  MessageSquare, 
  Send, 
  Calendar, 
  User, 
  MapPin, 
  Clock, 
  Euro,
  FileText,
  Languages
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import GlowingCard from '../components/UI/GlowingCard';
import { ReportService } from '../services/reports';
import { useToast } from '../hooks/useToast';

const ReportViewer: React.FC = () => {
  const { t, language } = useLanguage();
  const { showSuccess, showError } = useToast();
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Mock report data
  const report = {
    id: '1',
    projectName: 'Office Building Inspection',
    projectNumber: 'BN-2024-001',
    address: 'Bahnhofstrasse 15, 8001 Zurich',
    inspectionDate: '2024-01-15',
    inspector: 'Flavio Boschian',
    transportCost: 85,
    timeSpent: '3.5 hours',
    sections: [
      {
        id: '1',
        wohnung: 'OFFICE-A',
        haus: '1st Floor',
        fotoreihe: '9246–9286',
        datum: '2024-01-15',
        feststellungen: 'Die kapazitive Feuchtigkeitsmessung beim Brausekopf ergab den Digitalwert von 72. Der Untergrund in diesem Bereich ist gemäss Tabelle auf Seite 12: nass.',
        bewertung: 'Immediate attention required for moisture control.',
        photos: [
          'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop'
        ]
      }
    ],
    comments: [
      {
        id: '1',
        author: 'Max Mustermann',
        content: 'Thank you for the detailed report. When can we schedule the follow-up inspection?',
        timestamp: '2024-01-16T10:30:00Z'
      }
    ]
  };

  const handleBack = () => {
    window.history.back();
  };

  const handleDownloadPDF = async (lang: 'de' | 'en') => {
    try {
      showSuccess('PDF Generation', 'Generating PDF... This may take a moment.');

      // In a real implementation, you would get the actual report ID from the URL or props
      const reportId = '1'; // This should come from route params or props

      const result = await ReportService.generatePDF(reportId, lang);

      // Create a download link
      const link = document.createElement('a');
      link.href = result.pdfUrl;
      link.download = result.fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showSuccess('PDF Downloaded', 'Your report PDF has been generated and downloaded.');
    } catch (error) {
      console.error('PDF generation failed:', error);
      showError('PDF Generation Failed', 'Failed to generate PDF. Please try again.');
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingComment(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('Comment submitted:', newComment);
    setNewComment('');
    setIsSubmittingComment(false);
    
    // Show success message
    alert(t('report.commentSuccess'));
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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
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
                {t('report.title')}
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                {report.projectName} - #{report.projectNumber}
              </p>
            </div>
          </div>

          {/* Download Buttons */}
          <div className="flex space-x-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleDownloadPDF('de')}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Project Details */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-8"
      >
        <GlowingCard intensity="medium">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              {t('report.projectDetails')}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Address</div>
                  <div className="font-medium text-gray-900 dark:text-white">{report.address}</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">{t('report.inspectionDate')}</div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {new Date(report.inspectionDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">{t('report.inspector')}</div>
                  <div className="font-medium text-gray-900 dark:text-white">{report.inspector}</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Euro className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">{t('report.transportCost')}</div>
                  <div className="font-medium text-gray-900 dark:text-white">CHF {report.transportCost}</div>
                </div>
              </div>
            </div>
          </div>
        </GlowingCard>
      </motion.div>

      {/* Report Sections */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="mb-8"
      >
        <div className="space-y-6">
          {report.sections.map((section, index) => (
            <GlowingCard key={section.id} intensity="low">
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Section Details */}
                  <div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Wohnung</div>
                        <div className="text-gray-900 dark:text-white">{section.wohnung}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Haus</div>
                        <div className="text-gray-900 dark:text-white">{section.haus}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Fotoreihe</div>
                        <div className="text-gray-900 dark:text-white">{section.fotoreihe}</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Datum</div>
                        <div className="text-gray-900 dark:text-white">
                          {new Date(section.datum).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Feststellung(en)
                        </div>
                        <p className="text-gray-900 dark:text-white text-sm leading-relaxed">
                          {section.feststellungen}
                        </p>
                      </div>
                      
                      <div>
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Bewertung
                        </div>
                        <p className="text-gray-900 dark:text-white text-sm leading-relaxed">
                          {section.bewertung}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Photos */}
                  <div>
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Foto Beleg
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {section.photos.map((photo, photoIndex) => (
                        <img
                          key={photoIndex}
                          src={photo}
                          alt={`Section ${index + 1} Photo ${photoIndex + 1}`}
                          className="w-full h-48 object-cover rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => window.open(photo, '_blank')}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </GlowingCard>
          ))}
        </div>
      </motion.div>

      {/* Comments Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <GlowingCard intensity="medium">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>{t('report.comments')}</span>
            </h3>
            
            {/* Existing Comments */}
            <div className="space-y-4 mb-6">
              {report.comments.length > 0 ? (
                report.comments.map((comment) => (
                  <div key={comment.id} className="bg-gray-50 dark:bg-dark-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {comment.author}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(comment.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      {comment.content}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                  {t('report.noComments')}
                </p>
              )}
            </div>
            
            {/* Add Comment Form */}
            <form onSubmit={handleSubmitComment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('report.addComment')}
                </label>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white resize-none"
                  placeholder={t('report.commentPlaceholder')}
                />
              </div>
              
              <motion.button
                type="submit"
                disabled={isSubmittingComment || !newComment.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmittingComment ? (
                  <motion.div 
                    className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{t('report.submitComment')}</span>
              </motion.button>
            </form>
          </div>
        </GlowingCard>
      </motion.div>
    </div>
  );
};

export default ReportViewer;