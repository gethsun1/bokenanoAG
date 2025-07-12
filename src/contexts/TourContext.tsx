import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

export interface TourStep {
  target: string;
  content: string;
  title?: string;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  disableBeacon?: boolean;
  hideCloseButton?: boolean;
  hideFooter?: boolean;
  showProgress?: boolean;
  showSkipButton?: boolean;
  spotlightClicks?: boolean;
  styles?: any;
}

export interface TourConfig {
  id: string;
  name: string;
  description: string;
  role: 'admin' | 'client' | 'all';
  steps: TourStep[];
  autoStart?: boolean;
  showProgress?: boolean;
  showSkipButton?: boolean;
  continuous?: boolean;
  scrollToFirstStep?: boolean;
}

export interface TourState {
  isRunning: boolean;
  currentTour: string | null;
  currentStepIndex: number;
  completedTours: string[];
  tourPreferences: {
    autoStartTours: boolean;
    showToursOnFirstLogin: boolean;
    disableAllTours: boolean;
  };
}

interface TourContextType {
  tourState: TourState;
  availableTours: TourConfig[];
  startTour: (tourId: string) => void;
  stopTour: () => void;
  nextStep: () => void;
  previousStep: () => void;
  skipTour: () => void;
  markTourCompleted: (tourId: string) => void;
  isTourCompleted: (tourId: string) => boolean;
  updateTourPreferences: (preferences: Partial<TourState['tourPreferences']>) => void;
  resetAllTours: () => void;
  getCurrentTourConfig: () => TourConfig | null;
}

const TourContext = createContext<TourContextType | undefined>(undefined);

const TOUR_STORAGE_KEY = 'platform_tour_state';

export const TourProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  
  const [tourState, setTourState] = useState<TourState>({
    isRunning: false,
    currentTour: null,
    currentStepIndex: 0,
    completedTours: [],
    tourPreferences: {
      autoStartTours: true,
      showToursOnFirstLogin: true,
      disableAllTours: false,
    },
  });

  const [availableTours, setAvailableTours] = useState<TourConfig[]>([]);

  // Load tour state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem(TOUR_STORAGE_KEY);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setTourState(prev => ({
          ...prev,
          completedTours: parsed.completedTours || [],
          tourPreferences: { ...prev.tourPreferences, ...parsed.tourPreferences },
        }));
      } catch (error) {
        console.error('Failed to parse tour state from localStorage:', error);
      }
    }
  }, []);

  // Save tour state to localStorage whenever it changes
  useEffect(() => {
    const stateToSave = {
      completedTours: tourState.completedTours,
      tourPreferences: tourState.tourPreferences,
    };
    localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(stateToSave));
  }, [tourState.completedTours, tourState.tourPreferences]);

  const startTour = useCallback((tourId: string) => {
    if (tourState.tourPreferences.disableAllTours) {
      return;
    }

    const tour = availableTours.find(t => t.id === tourId);
    if (!tour) {
      console.warn(`Tour with id "${tourId}" not found`);
      return;
    }

    // Check if user role matches tour requirements
    if (tour.role !== 'all' && tour.role !== profile?.role) {
      console.warn(`Tour "${tourId}" is not available for role "${profile?.role}"`);
      return;
    }

    setTourState(prev => ({
      ...prev,
      isRunning: true,
      currentTour: tourId,
      currentStepIndex: 0,
    }));
  }, [availableTours, profile?.role, tourState.tourPreferences.disableAllTours]);

  const stopTour = useCallback(() => {
    setTourState(prev => ({
      ...prev,
      isRunning: false,
      currentTour: null,
      currentStepIndex: 0,
    }));
  }, []);

  const nextStep = useCallback(() => {
    setTourState(prev => ({
      ...prev,
      currentStepIndex: prev.currentStepIndex + 1,
    }));
  }, []);

  const previousStep = useCallback(() => {
    setTourState(prev => ({
      ...prev,
      currentStepIndex: Math.max(0, prev.currentStepIndex - 1),
    }));
  }, []);

  const skipTour = useCallback(() => {
    if (tourState.currentTour) {
      markTourCompleted(tourState.currentTour);
    }
    stopTour();
  }, [tourState.currentTour]);

  const markTourCompleted = useCallback((tourId: string) => {
    setTourState(prev => ({
      ...prev,
      completedTours: [...new Set([...prev.completedTours, tourId])],
    }));
  }, []);

  const isTourCompleted = useCallback((tourId: string) => {
    return tourState.completedTours.includes(tourId);
  }, [tourState.completedTours]);

  const updateTourPreferences = useCallback((preferences: Partial<TourState['tourPreferences']>) => {
    setTourState(prev => ({
      ...prev,
      tourPreferences: { ...prev.tourPreferences, ...preferences },
    }));
  }, []);

  const resetAllTours = useCallback(() => {
    setTourState(prev => ({
      ...prev,
      completedTours: [],
      isRunning: false,
      currentTour: null,
      currentStepIndex: 0,
    }));
  }, []);

  const getCurrentTourConfig = useCallback(() => {
    if (!tourState.currentTour) return null;
    return availableTours.find(t => t.id === tourState.currentTour) || null;
  }, [tourState.currentTour, availableTours]);

  // Initialize tours on mount
  useEffect(() => {
    // Import and set available tours
    import('../config/tourConfigs').then(({ allTours }) => {
      setAvailableTours(allTours);
    });
  }, []);

  const value: TourContextType = {
    tourState,
    availableTours,
    startTour,
    stopTour,
    nextStep,
    previousStep,
    skipTour,
    markTourCompleted,
    isTourCompleted,
    updateTourPreferences,
    resetAllTours,
    getCurrentTourConfig,
  };

  return (
    <TourContext.Provider value={value}>
      {children}
    </TourContext.Provider>
  );
};

export const useTour = () => {
  const context = useContext(TourContext);
  if (context === undefined) {
    throw new Error('useTour must be used within a TourProvider');
  }
  return context;
};
