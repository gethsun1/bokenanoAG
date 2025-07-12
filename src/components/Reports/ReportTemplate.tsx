import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, User, MapPin, Building, Hash, Camera, CheckSquare, Square } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface ReportTemplateProps {
  reportData: {
    projectName: string;
    reportNumber: string;
    inspectionDate: string;
    buildingType: string;
    streetAddress: string;
    zipCode: string;
    location: string;
    clientName: string;
    inspector: string;
    sections: ReportSection[];
  };
}

interface ReportSection {
  id: string;
  wohnung: string;
  haus: string;
  datum: string;
  feststellungen: string;
  bewertung: string;
  evaluation_options: string[];
  photos: AnnotatedPhoto[];
}

interface AnnotatedPhoto {
  id: string;
  originalUrl: string;
  annotatedUrl?: string;
  thumbnail: string;
  annotations: any[];
  caption?: string;
}

const ReportTemplate: React.FC<ReportTemplateProps> = ({ reportData }) => {
  const { t, language } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-dark-800 p-8 shadow-lg">
      {/* Report Header */}
      <div className="border-b-2 border-primary-500 pb-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              INSPECTION REPORT
            </h1>
            <p className="text-lg text-primary-600 dark:text-primary-400 font-semibold">
              BOKE NANO AG
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 dark:text-gray-300">Report Number</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {reportData.reportNumber}
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Project Information</h3>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">Project:</span> {reportData.projectName}</p>
              <p><span className="font-medium">Client:</span> {reportData.clientName}</p>
              <p><span className="font-medium">Address:</span> {reportData.streetAddress}, {reportData.zipCode} {reportData.location}</p>
              <p><span className="font-medium">Building Type:</span> {reportData.buildingType}</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Inspection Details</h3>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">Inspector:</span> {reportData.inspector}</p>
              <p><span className="font-medium">Date:</span> {new Date(reportData.inspectionDate).toLocaleDateString()}</p>
              <p><span className="font-medium">Sections:</span> {reportData.sections.length}</p>
              <p><span className="font-medium">Total Photos:</span> {reportData.sections.reduce((total, section) => total + section.photos.length, 0)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Report Sections */}
      <div className="space-y-8">
        {reportData.sections.map((section, index) => (
          <div key={section.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            {/* Section Header */}
            <div className="bg-gray-50 dark:bg-dark-700 -m-6 mb-6 p-4 rounded-t-lg">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                Section {index + 1}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600 dark:text-gray-300">Wohnung/Raum:</span>
                  <p className="font-semibold text-gray-900 dark:text-white">{section.wohnung}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600 dark:text-gray-300">Haus/Gebäude:</span>
                  <p className="font-semibold text-gray-900 dark:text-white">{section.haus}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600 dark:text-gray-300">Datum:</span>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {new Date(section.datum).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Section Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Text Content */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Feststellung(en)
                  </h3>
                  <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                    <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
                      {section.feststellungen}
                    </p>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Bewertung
                  </h3>
                  <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg">
                    <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
                      {section.bewertung}
                    </p>
                    
                    {/* Evaluation Options */}
                    {section.evaluation_options && section.evaluation_options.length > 0 && (
                      <div className="mt-3">
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Evaluation Results
                        </div>
                        <div className="space-y-1">
                          {section.evaluation_options.map((option, idx) => (
                            <div key={idx} className="flex items-center space-x-2">
                              <CheckSquare className="h-4 w-4 text-primary-500" />
                              <span className="text-sm text-gray-900 dark:text-white">{option}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Photos */}
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Foto Beleg
                </h3>
                <div className="space-y-3">
                  {section.photos.map((photo, photoIndex) => (
                    <div key={photo.id} className="border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                      <img
                        src={photo.annotatedUrl || photo.originalUrl}
                        alt={`Section ${index + 1} Photo ${photoIndex + 1}`}
                        className="w-full h-48 object-cover"
                      />
                      {photo.caption && (
                        <div className="p-2 bg-gray-50 dark:bg-dark-700">
                          <p className="text-xs text-gray-600 dark:text-gray-300">
                            {photo.caption}
                          </p>
                        </div>
                      )}
                      {photo.annotations.length > 0 && (
                        <div className="p-2 bg-primary-50 dark:bg-primary-900/20">
                          <p className="text-xs text-primary-600 dark:text-primary-400">
                            {photo.annotations.length} annotation(s) applied
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Report Footer */}
      <div className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="text-center text-sm text-gray-600 dark:text-gray-300">
          <p className="font-semibold">BOKE NANO AG Zweigstelle Nidwalden</p>
          <p>Abteilung Expertisen Silvio D. Boschian</p>
          <p>Nelkenstrasse 2 Schürmatt 16</p>
          <p>6060 Sarnen 6362 Stansstad NW</p>
          <p className="mt-2">Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  );
};

export default ReportTemplate;