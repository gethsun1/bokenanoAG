import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft,
  Save,
  Send,
  Plus,
  Calendar,
  Building,
  MapPin,
  User,
  Hash,
  Eye,
  Download,
  CheckCircle,
  Clock,
  GripVertical,
  ChevronDown,
  ChevronUp,
  X,
  Camera,
  Edit3,
  Upload
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import GlowingCard from '../components/UI/GlowingCard';
import ProfessionalPhotoEditor from '../components/Modals/ProfessionalPhotoEditor';
import TransportCalculator from '../components/Transport/TransportCalculator';
import { useAlert } from '../hooks/useAlert';
import { useToast } from '../hooks/useToast';
import CustomAlert from '../components/UI/CustomAlert';
import Toast from '../components/UI/Toast';
import ReportSectionForm from '../components/Reports/ReportSectionForm';

interface ReportSection {
  id: string;
  wohnung: string;
  haus: string;
  datum: string;
  feststellungen: string;
  bewertung: string;
  evaluation_options: string[];
  photos: AnnotatedPhoto[];
  isCollapsed: boolean;
  order: number;
}

interface AnnotatedPhoto {
  id: string;
  originalUrl: string;
  annotatedUrl?: string;
  thumbnail: string;
  annotations: any[];
  caption?: string;
}

interface ReportData {
  id: string;
  projectId: string;
  projectName: string;
  reportNumber: string;
  inspectionDate: string;
  buildingType: 'new' | 'old' | 'renovation';
  streetAddress: string;
  zipCode: string;
  location: string;
  hotelRoom?: string;
  clientName: string;
  clientEmail: string;
  sections: ReportSection[];
  status: 'draft' | 'finalized';
  transportData?: any;
}

const ReportCreationPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { alertState, hideAlert, showSuccess, showConfirm } = useAlert();
  const { toastState, hideToast, showSuccess: showToastSuccess } = useToast();
  
  const [reportData, setReportData] = useState<ReportData>({
    id: '',
    projectId: '1', // Mock project ID
    projectName: 'Luxury Hotel Zurich',
    reportNumber: `BN-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
    inspectionDate: new Date().toISOString().split('T')[0],
    buildingType: 'renovation',
    streetAddress: 'Bahnhofstrasse 15',
    zipCode: '8001',
    location: 'Zurich',
    hotelRoom: '',
    clientName: 'Hotel Zurich AG',
    clientEmail: 'manager@hotelzurich.ch',
    sections: [
      {
        id: '1',
        wohnung: '',
        haus: '',
        fotoreihe: '',
        datum: new Date().toISOString().split('T')[0],
        feststellungen: '',
        bewertung: '',
        photos: [],
        isCollapsed: false,
        order: 1
      }
    ],
    status: 'draft'
  });

  const [showPhotoEditor, setShowPhotoEditor] = useState(false);
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Auto-save functionality
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      handleAutoSave();
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [reportData]);

  const handleAutoSave = async () => {
    setIsAutoSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    setLastSaved(new Date());
    setIsAutoSaving(false);
  };

  const addSection = () => {
    const newSection: ReportSection = {
      id: Date.now().toString(),
      wohnung: '',
      datum: new Date().toISOString().split('T')[0],
      feststellungen: '',
      bewertung: '',
      evaluation_options: [],
      photos: [],
      isCollapsed: false,
      order: reportData.sections.length + 1
    };
    
    setReportData(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));
    
    showToastSuccess('Section Added', 'New section has been added to the report.');
  };

  const updateSection = (sectionId: string, field: keyof ReportSection, value: any) => {
    setReportData(prev => ({
      ...prev,
      sections: prev.sections.map(section => 
        section.id === sectionId ? { ...section, [field]: value } : section
      )
    }));
  };

  const removeSection = (sectionId: string) => {
    if (reportData.sections.length > 1) {
      showConfirm(
        'Remove Section',
        'Are you sure you want to remove this section? This action cannot be undone.',
        () => {
          setReportData(prev => ({
            ...prev,
            sections: prev.sections.filter(section => section.id !== sectionId)
          }));
          showToastSuccess('Section Removed', 'Section has been removed from the report.');
        }
      );
    }
  };

  const toggleSection = (sectionId: string) => {
    updateSection(sectionId, 'isCollapsed', !reportData.sections.find(s => s.id === sectionId)?.isCollapsed);
  };

  const openPhotoEditor = (sectionId: string) => {
    setCurrentSectionId(sectionId);
    setShowPhotoEditor(true);
  };

  const handlePhotoEditorSave = (annotatedPhoto: AnnotatedPhoto) => {
    if (currentSectionId) {
      const section = reportData.sections.find(s => s.id === currentSectionId);
      if (section) {
        updateSection(currentSectionId, 'photos', [...section.photos, annotatedPhoto]);
        showToastSuccess('Photo Added', 'Professional annotated photo has been added to the section.');
      }
    }
    setShowPhotoEditor(false);
    setCurrentSectionId(null);
  };

  const handlePhotoUpload = (sectionId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newPhotos: AnnotatedPhoto[] = [];
      Array.from(files).forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const photoUrl = e.target?.result as string;
          const newPhoto: AnnotatedPhoto = {
            id: `${Date.now()}-${index}`,
            originalUrl: photoUrl,
            thumbnail: photoUrl,
            annotations: [],
            caption: `Photo ${index + 1}`
          };
          newPhotos.push(newPhoto);
          
          if (newPhotos.length === files.length) {
            const section = reportData.sections.find(s => s.id === sectionId);
            if (section) {
              updateSection(sectionId, 'photos', [...section.photos, ...newPhotos]);
              showToastSuccess('Photos Uploaded', `${newPhotos.length} photo(s) have been uploaded.`);
            }
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (sectionId: string, photoId: string) => {
    showConfirm(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      () => {
        const section = reportData.sections.find(s => s.id === sectionId);
        if (section) {
          const newPhotos = section.photos.filter(photo => photo.id !== photoId);
          updateSection(sectionId, 'photos', newPhotos);
          showToastSuccess('Photo Removed', 'Photo has been removed from the section.');
        }
      }
    );
  };

  const handleSaveReport = async () => {
    setIsAutoSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Saving report:', reportData);
    setLastSaved(new Date());
    setIsAutoSaving(false);
    showSuccess('Report Saved', 'Your report has been saved as a draft successfully.');
  };

  const handlePreviewReport = () => {
    console.log('Previewing report:', reportData);
    showToastSuccess('Preview Generated', 'Report preview is being generated...');
  };

  const handleDownloadPDF = (language: 'de' | 'en') => {
    console.log(`Downloading PDF in ${language}:`, reportData);
    showToastSuccess('PDF Generated', `PDF report in ${language.toUpperCase()} is being generated...`);
  };

  const handleFinalizeReport = async () => {
    showConfirm(
      'Finalize Report',
      'Are you sure you want to finalize this report? Once finalized, it will be sent to the client and cannot be edited.',
      async () => {
        setReportData(prev => ({ ...prev, status: 'finalized' }));
        console.log('Finalizing and sending report:', reportData);
        showSuccess('Report Finalized', 'Report has been finalized and sent to the client successfully.');
      },
      undefined,
      'Finalize & Send',
      'Cancel'
    );
  };

  const handleBack = () => {
    showConfirm(
      'Leave Report Creation',
      'Are you sure you want to leave? Any unsaved changes will be lost.',
      () => {
        window.history.back();
      }
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                Professional Inspection Report
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                {reportData.projectName} - #{reportData.reportNumber}
              </p>
            </div>
          </div>

          {/* Auto-save indicator */}
          <div className="flex items-center space-x-4">
            {isAutoSaving ? (
              <div className="flex items-center space-x-2 text-primary-600 dark:text-primary-400">
                <motion.div 
                  className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <span className="text-sm">Saving...</span>
              </div>
            ) : lastSaved ? (
              <div className="flex items-center space-x-2 text-success-600 dark:text-success-400">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Saved {lastSaved.toLocaleTimeString()}</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Report Info Card */}
        <GlowingCard intensity="medium">
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="flex items-center space-x-2">
                <Building className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Project</div>
                  <div className="font-medium text-gray-900 dark:text-white">{reportData.projectName}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Client</div>
                  <div className="font-medium text-gray-900 dark:text-white">{reportData.clientName}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Address</div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {reportData.streetAddress}, {reportData.zipCode} {reportData.location}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Date</div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {new Date(reportData.inspectionDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Basic Report Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Report Number
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    value={reportData.reportNumber}
                    onChange={(e) => setReportData(prev => ({ ...prev, reportNumber: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Building Type
                </label>
                <select
                  value={reportData.buildingType}
                  onChange={(e) => setReportData(prev => ({ ...prev, buildingType: e.target.value as 'new' | 'old' | 'renovation' }))}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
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
                  value={reportData.hotelRoom}
                  onChange={(e) => setReportData(prev => ({ ...prev, hotelRoom: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                  placeholder="Room 101"
                />
              </div>
            </div>
          </div>
        </GlowingCard>
      </motion.div>

      {/* Report Sections */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Inspection Sections
          </h2>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addSection}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Section</span>
          </motion.button>
        </div>

        <div className="space-y-6" data-tour="report-sections">
          {reportData.sections.map((section, index) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlowingCard intensity="low">
                {/* Section Header */}
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-dark-700 rounded-t-lg border-b border-gray-200 dark:border-gray-600">
                  <div className="flex items-center space-x-3">
                    <GripVertical className="h-4 w-4 text-gray-400 cursor-move" />
                    <span className="font-medium text-gray-900 dark:text-white">
                      Section {index + 1}
                    </span>
                    {section.photos.length > 0 && (
                      <div className="flex items-center space-x-1 text-success-600 dark:text-success-400">
                        <Camera className="h-4 w-4" />
                        <span className="text-xs">{section.photos.length} photo(s)</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleSection(section.id)}
                      className="p-1 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {section.isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                    </motion.button>
                    {reportData.sections.length > 1 && (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => removeSection(section.id)}
                        className="p-1 rounded text-red-400 hover:text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Section Content */}
                {!section.isCollapsed && (
                  <div className="p-6 space-y-6">
                    <ReportSectionForm
                      section={section}
                      onUpdate={updateSection}
                      onPhotoUpload={handlePhotoUpload}
                      onPhotoEdit={openPhotoEditor}
                      onPhotoRemove={removePhoto}
                    />
                  </div>
                )}
              </GlowingCard>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Transport & Time Tracking */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="mb-8"
      >
        <TransportCalculator 
          projectAddress={`${reportData.streetAddress}, ${reportData.zipCode} ${reportData.location}`}
          onTransportDataChange={(data) => setReportData(prev => ({ ...prev, transportData: data }))}
        />
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="sticky bottom-4 bg-white dark:bg-dark-900 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
      >
        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4" data-tour="report-preview">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSaveReport}
            className="flex items-center justify-center space-x-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
          >
            <Save className="h-5 w-5" />
            <span>Save Draft</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handlePreviewReport}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Eye className="h-5 w-5" />
            <span>Preview Report</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleDownloadPDF('de')}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-success-500 text-white rounded-lg hover:bg-success-600 transition-colors"
          >
            <Download className="h-5 w-5" />
            <span>Download PDF (DE)</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleDownloadPDF('en')}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-success-500 text-white rounded-lg hover:bg-success-600 transition-colors"
          >
            <Download className="h-5 w-5" />
            <span>Download PDF (EN)</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleFinalizeReport}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            style={{
              boxShadow: '0 0 20px rgba(0, 60, 100, 0.4)'
            }}
          >
            <Send className="h-5 w-5" />
            <span>Finalize & Send to Client</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Professional Photo Editor Modal */}
      <ProfessionalPhotoEditor
        isOpen={showPhotoEditor}
        onClose={() => setShowPhotoEditor(false)}
        onSave={handlePhotoEditorSave}
      />

      {/* Custom Alert */}
      <CustomAlert
        isOpen={alertState.isOpen}
        onClose={hideAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
        confirmText={alertState.confirmText}
        cancelText={alertState.cancelText}
        onConfirm={alertState.onConfirm}
        onCancel={alertState.onCancel}
      />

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

export default ReportCreationPage;