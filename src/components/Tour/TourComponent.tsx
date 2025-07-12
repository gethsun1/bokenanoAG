import React, { useCallback } from 'react';
import Joyride, { CallBackProps, STATUS, EVENTS, ACTIONS } from 'react-joyride';
import { useTour } from '../../contexts/TourContext';
import { useLanguage } from '../../contexts/LanguageContext';

const TourComponent: React.FC = () => {
  const { t } = useLanguage();
  const {
    tourState,
    getCurrentTourConfig,
    nextStep,
    previousStep,
    stopTour,
    markTourCompleted,
  } = useTour();

  const currentTour = getCurrentTourConfig();

  const handleJoyrideCallback = useCallback((data: CallBackProps) => {
    const { status, type, action, index } = data;

    if (type === EVENTS.STEP_AFTER || type === EVENTS.TARGET_NOT_FOUND) {
      // Update step index
      if (action === ACTIONS.NEXT) {
        nextStep();
      } else if (action === ACTIONS.PREV) {
        previousStep();
      }
    } else if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      // Tour completed or skipped
      if (tourState.currentTour) {
        markTourCompleted(tourState.currentTour);
      }
      stopTour();
    } else if (status === STATUS.ERROR) {
      console.error('Tour error:', data);
      stopTour();
    }
  }, [nextStep, previousStep, stopTour, markTourCompleted, tourState.currentTour]);

  // Custom locale for tour buttons
  const tourLocale = {
    back: t('tour.back', 'Back'),
    close: t('tour.close', 'Close'),
    last: t('tour.finish', 'Finish'),
    next: t('tour.next', 'Next'),
    skip: t('tour.skip', 'Skip Tour'),
  };

  if (!tourState.isRunning || !currentTour) {
    return null;
  }

  return (
    <Joyride
      steps={currentTour.steps}
      run={tourState.isRunning}
      stepIndex={tourState.currentStepIndex}
      callback={handleJoyrideCallback}
      continuous={currentTour.continuous ?? true}
      showProgress={currentTour.showProgress ?? true}
      showSkipButton={currentTour.showSkipButton ?? true}
      scrollToFirstStep={currentTour.scrollToFirstStep ?? true}
      disableOverlayClose={true}
      disableCloseOnEsc={false}
      hideCloseButton={false}
      spotlightClicks={false}
      locale={tourLocale}
      styles={{
        options: {
          primaryColor: '#3B82F6',
          backgroundColor: '#1F2937',
          textColor: '#F9FAFB',
          overlayColor: 'rgba(0, 0, 0, 0.7)',
          spotlightShadow: '0 0 15px rgba(59, 130, 246, 0.4)',
          zIndex: 10000,
        },
        tooltip: {
          backgroundColor: '#1F2937',
          borderRadius: '12px',
          color: '#F9FAFB',
          fontSize: '14px',
          padding: '0',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
          border: '1px solid #374151',
          maxWidth: '400px',
        },
        tooltipContainer: {
          textAlign: 'left',
        },
        tooltipTitle: {
          color: '#3B82F6',
          fontSize: '16px',
          fontWeight: '600',
          margin: '0 0 8px 0',
          padding: '20px 20px 0 20px',
        },
        tooltipContent: {
          padding: '0 20px 20px 20px',
          lineHeight: '1.5',
          fontSize: '14px',
        },
        tooltipFooter: {
          padding: '16px 20px 20px 20px',
          borderTop: '1px solid #374151',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        },
        buttonNext: {
          backgroundColor: '#3B82F6',
          borderRadius: '8px',
          color: '#FFFFFF',
          fontSize: '14px',
          fontWeight: '500',
          padding: '8px 16px',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        },
        buttonBack: {
          backgroundColor: 'transparent',
          borderRadius: '8px',
          color: '#9CA3AF',
          fontSize: '14px',
          fontWeight: '500',
          padding: '8px 16px',
          border: '1px solid #374151',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        },
        buttonSkip: {
          backgroundColor: 'transparent',
          color: '#9CA3AF',
          fontSize: '14px',
          fontWeight: '500',
          padding: '8px 16px',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        },
        buttonClose: {
          backgroundColor: 'transparent',
          color: '#9CA3AF',
          fontSize: '18px',
          fontWeight: '500',
          padding: '4px',
          border: 'none',
          cursor: 'pointer',
          position: 'absolute',
          right: '12px',
          top: '12px',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '4px',
          transition: 'all 0.2s ease',
        },
        spotlight: {
          borderRadius: '8px',
          border: '2px solid #3B82F6',
        },
        overlay: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(2px)',
        },
        beacon: {
          backgroundColor: '#3B82F6',
          border: '2px solid #FFFFFF',
          borderRadius: '50%',
          boxShadow: '0 0 0 6px rgba(59, 130, 246, 0.3)',
        },
        beaconInner: {
          backgroundColor: '#3B82F6',
          borderRadius: '50%',
        },
        beaconOuter: {
          backgroundColor: 'rgba(59, 130, 246, 0.3)',
          borderRadius: '50%',
          border: '2px solid rgba(59, 130, 246, 0.5)',
        },
      }}
    />
  );
};

export default TourComponent;
