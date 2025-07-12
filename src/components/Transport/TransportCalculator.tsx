import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calculator, Clock, Play, Square, Euro, Save } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import GlowingCard from '../UI/GlowingCard';
import { GoogleMapsService } from '../../services/googleMaps';

interface TransportCalculatorProps {
  projectAddress?: string;
  onTransportDataChange?: (data: TransportData) => void;
}

interface TransportData {
  startAddress: string;
  endAddress: string;
  distance: number;
  rate: number;
  totalCost: number;
  hourlyRate?: number;
  transportHourlyRate?: number;
  checkInTime?: Date;
  checkOutTime?: Date;
  totalMinutes?: number;
  manualTimeEntry?: boolean;
}

const TransportCalculator: React.FC<TransportCalculatorProps> = ({ 
  projectAddress = '',
  onTransportDataChange 
}) => {
  const { t } = useLanguage();
  const { adminSettings } = useAuth();
  const [transportData, setTransportData] = useState<TransportData>({
    startAddress: 'Nelkenstrasse 2, 6060 Sarnen', // Flavio's office
    endAddress: projectAddress,
    distance: 0,
    rate: adminSettings?.transport_rate_per_km || 5.0,
    totalCost: 0,
    hourlyRate: adminSettings?.hourly_rate || 200.0,
    transportHourlyRate: adminSettings?.transport_hourly_rate || 150.0
  });
  const [isWorking, setIsWorking] = useState(false);
  const [workStartTime, setWorkStartTime] = useState<Date | null>(null);
  const [currentWorkTime, setCurrentWorkTime] = useState(0);
  const [showManualTimeEntry, setShowManualTimeEntry] = useState(false);
  const [manualStartTime, setManualStartTime] = useState('');
  const [manualEndTime, setManualEndTime] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [isCalculatingDistance, setIsCalculatingDistance] = useState(false);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWorking && workStartTime) {
      interval = setInterval(() => {
        const now = new Date();
        const diff = Math.floor((now.getTime() - workStartTime.getTime()) / 1000 / 60);
        setCurrentWorkTime(diff);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorking, workStartTime]);

  // Calculate distance using Google Maps API
  const calculateDistance = async () => {
    if (!transportData.startAddress || !transportData.endAddress) {
      console.warn('Start and end addresses are required for distance calculation');
      return;
    }

    setIsCalculatingDistance(true);

    try {
      // Use Google Maps Distance Matrix API for accurate distance calculation
      const result = await GoogleMapsService.calculateDistance(
        transportData.startAddress,
        transportData.endAddress
      );

      if (result.status === 'success') {
        const totalCost = result.distance * transportData.rate;

        const updatedData = {
          ...transportData,
          distance: result.distance,
          totalCost
        };

        setTransportData(updatedData);
        onTransportDataChange?.(updatedData);
      } else {
        console.error('Distance calculation failed:', result.error);
        // You might want to show an error message to the user here
        alert(`Distance calculation failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Error calculating distance:', error);
      alert('Failed to calculate distance. Please try again.');
    } finally {
      setIsCalculatingDistance(false);
    }
  };

  const handleCheckIn = () => {
    const now = new Date();
    setIsWorking(true);
    setWorkStartTime(now);
    setTransportData(prev => ({ ...prev, checkInTime: now }));
  };

  const handleCheckOut = () => {
    if (!workStartTime) return;
    
    const now = new Date();
    const totalMinutes = Math.floor((now.getTime() - workStartTime.getTime()) / 1000 / 60);
    
    setIsWorking(false);
    setTransportData(prev => ({ 
      ...prev, 
      checkOutTime: now,
      totalMinutes
    }));
    
    const updatedData = {
      ...transportData,
      checkOutTime: now,
      totalMinutes
    };
    
    onTransportDataChange?.(updatedData);
  };

  const handleManualTimeEntry = () => {
    if (!manualStartTime || !manualEndTime || !manualDate) return;
    
    const startDateTime = new Date(`${manualDate}T${manualStartTime}`);
    const endDateTime = new Date(`${manualDate}T${manualEndTime}`);
    
    if (endDateTime <= startDateTime) {
      alert('End time must be after start time');
      return;
    }
    
    const totalMinutes = Math.floor((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60));
    
    setTransportData(prev => ({ 
      ...prev, 
      checkInTime: startDateTime,
      checkOutTime: endDateTime,
      totalMinutes,
      manualTimeEntry: true
    }));
    
    const updatedData = {
      ...transportData,
      checkInTime: startDateTime,
      checkOutTime: endDateTime,
      totalMinutes,
      manualTimeEntry: true
    };
    
    onTransportDataChange?.(updatedData);
    setShowManualTimeEntry(false);
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="space-y-6">
      {/* Transport Calculation */}
      <GlowingCard intensity="medium">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-primary-500" />
            <span>{t('transport.title')}</span>
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('transport.start')}
              </label>
              <input
                type="text"
                value={transportData.startAddress}
                onChange={(e) => setTransportData({ ...transportData, startAddress: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                placeholder="Your starting address"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('transport.end')}
              </label>
              <input
                type="text"
                value={transportData.endAddress}
                onChange={(e) => setTransportData({ ...transportData, endAddress: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                placeholder="Project site address"
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('transport.rate')}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={transportData.rate}
                  onChange={(e) => setTransportData({ ...transportData, rate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('transport.distance')}
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    value={transportData.distance}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-dark-600 text-gray-500 dark:text-gray-400"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={calculateDistance}
                    disabled={isCalculatingDistance}
                    className={`px-3 py-2 text-white rounded-lg transition-colors ${
                      isCalculatingDistance
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-primary-500 hover:bg-primary-600'
                    }`}
                  >
                    {isCalculatingDistance ? (
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <Calculator className="h-4 w-4" />
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
            
            {transportData.distance > 0 && (
              <div className="p-4 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Euro className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                    <span className="font-medium text-primary-800 dark:text-primary-200">
                      {t('transport.total')}
                    </span>
                  </div>
                  <div className="text-xl font-bold text-primary-600 dark:text-primary-400">
                    CHF {transportData.totalCost.toFixed(2)}
                  </div>
                </div>
                <p className="text-sm text-primary-600 dark:text-primary-400 mt-1">
                  {transportData.distance} km × CHF {transportData.rate}/km ({t('transport.twoWay')})
                </p>
              </div>
            )}
          </div>
        </div>
      </GlowingCard>

      {/* Time Tracking */}
      <GlowingCard intensity="medium">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
              <Clock className="h-5 w-5 text-primary-500" />
              <span>Time Tracking</span>
            </h3>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowManualTimeEntry(!showManualTimeEntry)}
              className="text-xs px-3 py-1 bg-gray-200 dark:bg-dark-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-dark-500 transition-colors"
            >
              {showManualTimeEntry ? 'Cancel Manual Entry' : 'Manual Time Entry'}
            </motion.button>
          </div>
          
          <div className="space-y-4">
            {/* Rate Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-gray-50 dark:bg-dark-700 rounded-lg mb-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Hourly Rate (CHF)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={transportData.hourlyRate}
                  onChange={(e) => setTransportData({ ...transportData, hourlyRate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Transport Hourly Rate (CHF)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={transportData.transportHourlyRate}
                  onChange={(e) => setTransportData({ ...transportData, transportHourlyRate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                />
              </div>
            </div>
            
            {/* Manual Time Entry Form */}
            {showManualTimeEntry && (
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg mb-4">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Manual Time Entry
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={manualDate}
                      onChange={(e) => setManualDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={manualStartTime}
                      onChange={(e) => setManualStartTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={manualEndTime}
                      onChange={(e) => setManualEndTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                    />
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleManualTimeEntry}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Manual Time Entry</span>
                </motion.button>
              </div>
            )}
            
            {/* Current Status */}
            <div className="text-center">
              {isWorking ? (
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-success-600 dark:text-success-400">
                    {formatTime(currentWorkTime)}
                  </div>
                  <div className="text-sm text-success-600 dark:text-success-400 flex items-center justify-center space-x-1">
                    <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
                    <span>{t('time.working')}</span>
                  </div>
                </div>
              ) : (
                <div className="text-gray-500 dark:text-gray-400">
                  {transportData.totalMinutes ? (
                    <div>
                      <div className="text-xl font-semibold flex items-center justify-center space-x-2">
                        {formatTime(transportData.totalMinutes)}
                        {transportData.manualTimeEntry && (
                          <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded">
                            Manual Entry
                          </span>
                        )}
                      </div>
                      <div className="text-sm">{t('time.total')}</div>
                    </div>
                  ) : (
                    <div className="text-sm">Ready to start</div>
                  )}
                </div>
              )}
            </div>
            
            {/* Control Buttons */}
            <div className="flex space-x-3">
              {!isWorking ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCheckIn}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-success-500 text-white rounded-lg hover:bg-success-600 transition-colors"
                >
                  <Play className="h-4 w-4" />
                  <span>{t('time.checkIn')}</span>
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCheckOut}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-error-500 text-white rounded-lg hover:bg-error-600 transition-colors"
                >
                  <Square className="h-4 w-4" />
                  <span>{t('time.checkOut')}</span>
                </motion.button>
              )}
            </div>
            
            {/* Time Details */}
            {(transportData.checkInTime || transportData.checkOutTime) && (
              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-xs text-gray-500 dark:text-gray-500">Check-in:</span>
                    <div>{transportData.checkInTime?.toLocaleTimeString()}</div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 dark:text-gray-500">Check-out:</span>
                    <div>{transportData.checkOutTime?.toLocaleTimeString()}</div>
                  </div>
                </div>
                
                {transportData.totalMinutes && transportData.hourlyRate && (
                  <div className="mt-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <div className="flex justify-between items-center text-primary-800 dark:text-primary-200">
                      <span>Time Cost:</span>
                      <span className="font-semibold">
                        CHF {((transportData.totalMinutes / 60) * transportData.hourlyRate).toFixed(2)}
                      </span>
                    </div>
                    <div className="text-xs text-primary-600 dark:text-primary-400 mt-1">
                      {(transportData.totalMinutes / 60).toFixed(2)} hours × CHF {transportData.hourlyRate}/hour
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </GlowingCard>
    </div>
  );
};

export default TransportCalculator;