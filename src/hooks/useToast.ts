import { useState, useCallback } from 'react';

interface ToastState {
  isVisible: boolean;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export const useToast = () => {
  const [toastState, setToastState] = useState<ToastState>({
    isVisible: false,
    type: 'info',
    title: ''
  });

  const showToast = useCallback((config: Omit<ToastState, 'isVisible'>) => {
    setToastState({
      ...config,
      isVisible: true
    });
  }, []);

  const hideToast = useCallback(() => {
    setToastState(prev => ({ ...prev, isVisible: false }));
  }, []);

  const showSuccess = useCallback((title: string, message?: string, duration = 5000) => {
    showToast({
      type: 'success',
      title,
      message,
      duration
    });
  }, [showToast]);

  const showError = useCallback((title: string, message?: string, duration = 5000) => {
    showToast({
      type: 'error',
      title,
      message,
      duration
    });
  }, [showToast]);

  const showWarning = useCallback((title: string, message?: string, duration = 5000) => {
    showToast({
      type: 'warning',
      title,
      message,
      duration
    });
  }, [showToast]);

  const showInfo = useCallback((title: string, message?: string, duration = 5000) => {
    showToast({
      type: 'info',
      title,
      message,
      duration
    });
  }, [showToast]);

  return {
    toastState,
    showToast,
    hideToast,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };
};