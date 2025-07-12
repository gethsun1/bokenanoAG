import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft,
  Save,
  Send,
  FileText,
  Calendar,
  MapPin,
  Building,
  User,
  Download,
  Eye,
  Plus,
  Camera,
  Edit3,
  X,
  GripVertical,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import GlowingCard from '../components/UI/GlowingCard';
import PhotoEditorModal from '../components/Modals/PhotoEditorModal';

interface ReportSection {
  id: string;
  wohnung: string;
  haus: string;
  fotoreihe: string;
  datum: string;
  feststellungen: string;
  bewertung: string;
  photos: string[];
  isCollapsed: boolean;
}

const ReportPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [showPhotoEditor, setShowPhotoEditor] = useState(false);
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
  const [sections, setSections] = useState<ReportSection[]>([
    {
      id: '1',
      wohnung: 'IAROPOLI',
      haus: '6A',
      fotoreihe: '9246–9286',
      datum: '2024-01-15',
      feststellungen: 'Die kapazitive Feuchtigkeitsmessung beim Brausekopf ergab den Digitalwert von 72. Der Untergrund in diesem Bereich ist gemäss Tabelle auf Seite 12: nass.',
      bewertung: 'Bewertung Zustand Badezimmer',
      photos: [],
      isCollapsed: false
    }
  ]);

  // Mock project data
  const project = {
    id: '1',
    name: 'Luxury Hotel Zurich',
    projectNumber: 'BN-2024-001',
    clientName: 'Hotel Zurich AG',
    address: 'Bahnhofstrasse 1, 8001 Zurich',
    buildingType: 'renovation'
  };

  const addSection = () => {
    const newSection: ReportSection = {
      id: Date.now().toString(),
      wohnung: '',
      haus: '',
      fotoreihe: '',
      datum: new Date().toISOString().split('T')[0],
      feststellungen: '',
      bewertung: '',
      photos: [],
      isCollapsed: false
    };
    setSections([...sections, newSection]);
  };

  const updateSection = (id: string, field: keyof ReportSection, value: any) => {
    setSections(sections.map(section => 
      section.id === id ? { ...section, [field]: value } : section
    ));
  };

  const removeSection = (id: string) => {
    if (sections.length > 1) {
      setSections(sections.filter(section => section.id !== id));
    }
  };

  const toggleSection = (id: string) => {
    setSections(sections.map(section => 
      section.id === id ? { ...section, isCollapsed: !section.isCollapsed } : section
    ));
  };

  const openPhotoEditor = (sectionId: string) => {
    setCurrentSectionId(sectionId);
    setShowPhotoEditor(true);
  };

  const handlePhotoEditorSave = (annotatedPhoto: string) => {
    if (currentSectionId) {
      const section = sections.find(s => s.id === currentSectionId);
      if (section) {
        updateSection(currentSectionId, 'photos', [...section.photos, annotatedPhoto]);
      }
    }
    setShowPhotoEditor(false);
    setCurrentSectionId(null);
  };

  const removePhoto = (sectionId: string, photoIndex: number) => {
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      const newPhotos = section.photos.filter((_, index) => index !== photoIndex);
      updateSection(sectionId, 'photos', newPhotos);
    }
  };

  const handleSaveReport = () => {
    console.log('Saving report:', { project, sections });
  };

  const handleFinalizeReport = () => {
    console.log('Finalizing report:', { project, sections });
    // This would generate PDF and send to client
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
        <div className="flex items-center space-x-4 mb-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.history.back()}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </motion.button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Inspection Report
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              {project.name} - #{project.projectNumber}
            </p>
          </div>
        </div>

        {/* Project Info Card */}
        <GlowingCard intensity="medium">
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center space-x-2">
                <Building className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Project</div>
                  <div className="font-medium text-gray-900 dark:text-white">{project.name}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Client</div>
                  <div className="font-medium text-gray-900 dark:text-white">{project.clientName}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Address</div>
                  <div className="font-medium text-gray-900 dark:text-white">{project.address}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Date</div>
                  <div className="font-medium text-gray-900 dark:text-white">{new Date().toLocaleDateString()}</div>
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
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Report Sections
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

        <div className="space-y-6">
          {sections.map((section, index) => (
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
                    <GripVertical className="h-4 w-4 text-gray-400" />
                    <span className="font-medium text-gray-900 dark:text-white">
                      Section {index + 1}
                    </span>
                    {section.photos.length > 0 && (
                      <div className="flex items-center space-x-1 text-green-600 dark:text-green-400">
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
                    {sections.length > 1 && (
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
                    {/* Basic Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Wohnung
                        </label>
                        <input
                          type="text"
                          value={section.wohnung}
                          onChange={(e) => updateSection(section.id, 'wohnung', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="IAROPOLI"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Haus
                        </label>
                        <input
                          type="text"
                          value={section.haus}
                          onChange={(e) => updateSection(section.id, 'haus', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="6A"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Fotoreihe
                        </label>
                        <input
                          type="text"
                          value={section.fotoreihe}
                          onChange={(e) => updateSection(section.id, 'fotoreihe', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                          placeholder="9246–9286"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Datum
                        </label>
                        <input
                          type="date"
                          value={section.datum}
                          onChange={(e) => updateSection(section.id, 'datum', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Feststellungen */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Feststellung(en)
                      </label>
                      <textarea
                        value={section.feststellungen}
                        onChange={(e) => updateSection(section.id, 'feststellungen', e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white resize-none"
                        placeholder="Describe observations and findings..."
                      />
                    </div>

                    {/* Photo Section */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Foto Beleg
                      </label>
                      
                      {/* Photo Editor Button */}
                      <div className="mb-4">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => openPhotoEditor(section.id)}
                          className="flex items-center space-x-2 px-4 py-3 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
                        >
                          <Edit3 className="h-5 w-5" />
                          <span>Take & Annotate Photo</span>
                        </motion.button>
                      </div>

                      {/* Photo Gallery */}
                      {section.photos.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                          {section.photos.map((photo, photoIndex) => (
                            <div key={photoIndex} className="relative group">
                              <img
                                src={photo}
                                alt={`Section ${index + 1} Photo ${photoIndex + 1}`}
                                className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={() => {
                                  // Open photo in modal for viewing
                                  window.open(photo, '_blank');
                                }}
                              />
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => removePhoto(section.id, photoIndex)}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="h-3 w-3" />
                              </motion.button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bewertung */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Bewertung
                      </label>
                      <textarea
                        value={section.bewertung}
                        onChange={(e) => updateSection(section.id, 'bewertung', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white resize-none"
                        placeholder="Evaluation and comments..."
                      />
                    </div>
                  </div>
                )}
              </GlowingCard>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4"
      >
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
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Eye className="h-5 w-5" />
          <span>Preview Report</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
        >
          <Download className="h-5 w-5" />
          <span>Download PDF</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleFinalizeReport}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          style={{
            boxShadow: '0 0 20px rgba(0, 150, 136, 0.4)'
          }}
        >
          <Send className="h-5 w-5" />
          <span>Finalize & Send to Client</span>
        </motion.button>
      </motion.div>

      {/* Photo Editor Modal */}
      <PhotoEditorModal
        isOpen={showPhotoEditor}
        onClose={() => setShowPhotoEditor(false)}
        onSave={handlePhotoEditorSave}
      />
    </div>
  );
};

export default ReportPage;