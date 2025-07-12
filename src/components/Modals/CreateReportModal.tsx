import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Camera, Calendar, FileText, GripVertical, ChevronDown, ChevronUp, Upload, Edit3 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import GlowingCard from '../UI/GlowingCard';
import PhotoEditorModal from './PhotoEditorModal';

interface CreateReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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

const CreateReportModal: React.FC<CreateReportModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const [sections, setSections] = useState<ReportSection[]>([
    {
      id: '1',
      wohnung: '',
      haus: '',
      fotoreihe: '',
      datum: new Date().toISOString().split('T')[0],
      feststellungen: '',
      bewertung: '',
      photos: [],
      isCollapsed: false
    }
  ]);
  const [selectedProject, setSelectedProject] = useState('');
  const [showPhotoEditor, setShowPhotoEditor] = useState(false);
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);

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

  const handlePhotoUpload = (sectionId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newPhotos: string[] = [];
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          newPhotos.push(e.target?.result as string);
          if (newPhotos.length === files.length) {
            updateSection(sectionId, 'photos', [
              ...sections.find(s => s.id === sectionId)?.photos || [],
              ...newPhotos
            ]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Creating report:', { selectedProject, sections });
    onClose();
  };

  // Mock projects
  const projects = [
    { id: '1', name: 'Luxury Hotel Zurich', number: 'BN-2024-001' },
    { id: '2', name: 'Office Complex Basel', number: 'BN-2024-002' },
    { id: '3', name: 'Residential Building Bern', number: 'BN-2024-003' }
  ];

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
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <GlowingCard intensity="high">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {t('reports.new')}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Create inspection report with multiple sections
                    </p>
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

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Project Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Select Project
                    </label>
                    <select
                      required
                      value={selectedProject}
                      onChange={(e) => setSelectedProject(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                    >
                      <option value="">Choose a project...</option>
                      {projects.map(project => (
                        <option key={project.id} value={project.id}>
                          {project.name} (#{project.number})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Report Sections */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                        {t('reports.sections')}
                      </h3>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={addSection}
                        className="flex items-center space-x-2 px-3 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{t('reports.addSection')}</span>
                      </motion.button>
                    </div>

                    <div className="space-y-4">
                      {sections.map((section, index) => (
                        <motion.div
                          key={section.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="border border-gray-200 dark:border-gray-700 rounded-lg"
                        >
                          {/* Section Header */}
                          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-dark-700 rounded-t-lg">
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
                                type="button"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => toggleSection(section.id)}
                                className="p-1 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                              >
                                {section.isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                              </motion.button>
                              {sections.length > 1 && (
                                <motion.button
                                  type="button"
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
                            <div className="p-4 space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    {t('reports.section.wohnung')}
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
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    {t('reports.section.haus')}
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
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    {t('reports.section.fotoreihe')}
                                  </label>
                                  <input
                                    type="text"
                                    value={section.fotoreihe}
                                    onChange={(e) => updateSection(section.id, 'fotoreihe', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                                    placeholder="9246–9286"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  {t('reports.section.datum')}
                                </label>
                                <div className="relative">
                                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                                  <input
                                    type="date"
                                    value={section.datum}
                                    onChange={(e) => updateSection(section.id, 'datum', e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  {t('reports.section.feststellungen')}
                                </label>
                                <textarea
                                  value={section.feststellungen}
                                  onChange={(e) => updateSection(section.id, 'feststellungen', e.target.value)}
                                  rows={3}
                                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white resize-none"
                                  placeholder="Describe observations and findings..."
                                />
                              </div>

                              {/* Photo Section */}
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  {t('reports.section.fotoBeleg')}
                                </label>
                                
                                {/* Photo Upload and Editor Buttons */}
                                <div className="flex space-x-2 mb-3">
                                  <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => handlePhotoUpload(section.id, e)}
                                    className="hidden"
                                    id={`photo-upload-${section.id}`}
                                  />
                                  <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => document.getElementById(`photo-upload-${section.id}`)?.click()}
                                    className="flex items-center space-x-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-600 transition-colors"
                                  >
                                    <Upload className="h-4 w-4" />
                                    <span className="text-sm">Upload Photos</span>
                                  </motion.button>
                                  
                                  <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => openPhotoEditor(section.id)}
                                    className="flex items-center space-x-2 px-3 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
                                  >
                                    <Edit3 className="h-4 w-4" />
                                    <span className="text-sm">Photo Editor</span>
                                  </motion.button>
                                </div>

                                {/* Photo Gallery */}
                                {section.photos.length > 0 && (
                                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                                    {section.photos.map((photo, photoIndex) => (
                                      <div key={photoIndex} className="relative group">
                                        <img
                                          src={photo}
                                          alt={`Section ${index + 1} Photo ${photoIndex + 1}`}
                                          className="w-full h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                                        />
                                        <motion.button
                                          whileHover={{ scale: 1.1 }}
                                          whileTap={{ scale: 0.9 }}
                                          onClick={() => removePhoto(section.id, photoIndex)}
                                          className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                          <X className="h-3 w-3" />
                                        </motion.button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  {t('reports.section.bewertung')}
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
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-3 pt-4">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onClose}
                      className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                    >
                      {t('actions.cancel')}
                    </motion.button>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex-1 px-4 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                    >
                      {t('actions.save')} Draft
                    </motion.button>
                  </div>
                </form>
              </div>
            </GlowingCard>
          </motion.div>
        </motion.div>
      )}

      {/* Photo Editor Modal */}
      <PhotoEditorModal
        isOpen={showPhotoEditor}
        onClose={() => setShowPhotoEditor(false)}
        onSave={handlePhotoEditorSave}
      />
    </AnimatePresence>
  );
};

export default CreateReportModal;