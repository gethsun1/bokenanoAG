import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Camera, 
  Edit3, 
  Upload, 
  X, 
  Save,
  CheckSquare,
  Square
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../hooks/useToast';

interface ReportSectionFormProps {
  section: {
    id: string;
    wohnung: string;
    haus: string;
    datum: string;
    feststellungen: string;
    bewertung: string;
    evaluation_options: string[];
    photos: any[];
  };
  onUpdate: (id: string, field: string, value: any) => void;
  onPhotoUpload: (id: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  onPhotoEdit: (id: string) => void;
  onPhotoRemove: (sectionId: string, photoId: string) => void;
}

// Predefined evaluation options
const EVALUATION_OPTIONS = [
  'Ausführung in Ordnung',
  'muss nachgearbeitet werden',
  'wird so nicht akzeptiert',
  'Rückbau nötig',
  'Andere Ausführung nötig'
];

const ReportSectionForm: React.FC<ReportSectionFormProps> = ({ 
  section, 
  onUpdate, 
  onPhotoUpload, 
  onPhotoEdit,
  onPhotoRemove
}) => {
  const { t } = useLanguage();
  const { adminSettings } = useAuth();
  const { showSuccess } = useToast();
  
  const [savedFindings, setSavedFindings] = useState<string[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<string[]>(section.evaluation_options || []);
  
  // Load saved findings on component mount
  useEffect(() => {
    // In a real implementation, this would fetch from the database
    // For demo purposes, we'll use some predefined findings
    const mockSavedFindings = [
      'Die kapazitive Feuchtigkeitsmessung beim Brausekopf ergab den Digitalwert von 72. Der Untergrund in diesem Bereich ist gemäss Tabelle auf Seite 12: nass.',
      'Risse in der Wand mit einer Breite von ca. 2mm wurden festgestellt. Die Risse verlaufen vertikal vom Boden bis zur Decke.',
      'Die Oberflächentemperatur an der Aussenwand beträgt 14.5°C, was auf eine unzureichende Wärmedämmung hinweist.',
      'Die Silikonfugen im Badezimmer weisen Schimmelbildung auf und müssen erneuert werden.',
      'Der Bodenbelag weist Unebenheiten auf, die außerhalb der zulässigen Toleranzen liegen.'
    ];
    
    setSavedFindings(mockSavedFindings);
  }, []);
  
  const handleFindingSelect = (finding: string) => {
    onUpdate(section.id, 'feststellungen', finding);
    showSuccess('Finding Selected', 'The selected finding has been applied to this section.');
  };
  
  const handleEvaluationOptionToggle = (option: string) => {
    const newOptions = selectedOptions.includes(option)
      ? selectedOptions.filter(o => o !== option)
      : [...selectedOptions, option];
    
    setSelectedOptions(newOptions);
    onUpdate(section.id, 'evaluation_options', newOptions);
  };
  
  const handleSaveNewFinding = () => {
    if (section.feststellungen && !savedFindings.includes(section.feststellungen)) {
      setSavedFindings([...savedFindings, section.feststellungen]);
      showSuccess('Finding Saved', 'Your new finding has been saved for future use.');
      
      // In a real implementation, this would save to the database
      // For example: saveFindingToDatabase(section.feststellungen);
    }
  };

  return (
    <div className="space-y-6">
      {/* Basic Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Wohnung
          </label>
          <input
            type="text"
            value={section.wohnung}
            onChange={(e) => onUpdate(section.id, 'wohnung', e.target.value)}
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
            onChange={(e) => onUpdate(section.id, 'haus', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
            placeholder="6A"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Datum
          </label>
          <input
            type="date"
            value={section.datum}
            onChange={(e) => onUpdate(section.id, 'datum', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
          />
        </div>
      </div>

      {/* Feststellungen with Dropdown */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Feststellung(en)
          </label>
          {section.feststellungen && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSaveNewFinding}
              className="text-xs px-2 py-1 bg-primary-500 text-white rounded hover:bg-primary-600 transition-colors"
            >
              <Save className="h-3 w-3 inline mr-1" />
              Save for Reuse
            </motion.button>
          )}
        </div>
        
        {/* Dropdown for saved findings */}
        <select
          value=""
          onChange={(e) => e.target.value && handleFindingSelect(e.target.value)}
          className="w-full px-3 py-2 mb-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
        >
          <option value="">-- Select a saved finding or enter new --</option>
          {savedFindings.map((finding, index) => (
            <option key={index} value={finding}>
              {finding.length > 60 ? finding.substring(0, 60) + '...' : finding}
            </option>
          ))}
        </select>
        
        {/* Text area for custom finding */}
        <textarea
          value={section.feststellungen}
          onChange={(e) => onUpdate(section.id, 'feststellungen', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white resize-none"
          placeholder="Die kapazitive Feuchtigkeitsmessung beim Brausekopf ergab den Digitalwert von 72. Der Untergrund in diesem Bereich ist gemäss Tabelle auf Seite 12: nass."
          data-tour="observations"
        />
      </div>

      {/* Professional Photo Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Professional Photo Documentation
        </label>
        
        {/* Photo Upload and Editor Buttons */}
        <div className="flex flex-wrap gap-2 mb-4" data-tour="photo-upload">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => onPhotoUpload(section.id, e)}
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
            onClick={() => onPhotoEdit(section.id)}
            className="flex items-center space-x-2 px-3 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
          >
            <Edit3 className="h-4 w-4" />
            <span className="text-sm">Professional Photo Editor</span>
          </motion.button>
        </div>

        {/* Professional Photo Gallery */}
        {section.photos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {section.photos.map((photo) => (
              <div key={photo.id} className="relative group">
                <img
                  src={photo.annotatedUrl || photo.originalUrl}
                  alt={photo.caption || `Photo ${photo.id}`}
                  className="w-full h-24 object-cover rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => window.open(photo.annotatedUrl || photo.originalUrl, '_blank')}
                />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onPhotoRemove(section.id, photo.id)}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </motion.button>
                {photo.annotations.length > 0 && (
                  <div className="absolute bottom-1 left-1 w-4 h-4 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs">
                    {photo.annotations.length}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bewertung with Checkboxes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Bewertung
        </label>
        <textarea
          value={section.bewertung}
          onChange={(e) => onUpdate(section.id, 'bewertung', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white resize-none"
          placeholder="Bewertung Zustand Badezimmer"
        />
        
        {/* Evaluation Options Checkboxes */}
        <div className="mt-3 space-y-2">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Evaluation Options:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
            {EVALUATION_OPTIONS.map((option) => (
              <div 
                key={option} 
                className="flex items-center space-x-2 p-2 rounded hover:bg-gray-100 dark:hover:bg-dark-700 cursor-pointer"
                onClick={() => handleEvaluationOptionToggle(option)}
              >
                {selectedOptions.includes(option) ? (
                  <CheckSquare className="h-5 w-5 text-primary-500" />
                ) : (
                  <Square className="h-5 w-5 text-gray-400" />
                )}
                <span className="text-sm text-gray-700 dark:text-gray-300">{option}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportSectionForm;