import { useState, useCallback } from 'react';

export const useAIBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  const toggleBot = useCallback(() => {
    setIsOpen(prev => {
      if (!prev) {
        setHasUnread(false); // Clear unread when opening
      }
      return !prev;
    });
  }, []);

  const closeBot = useCallback(() => {
    setIsOpen(false);
  }, []);

  const openBot = useCallback(() => {
    setIsOpen(true);
    setHasUnread(false);
  }, []);

  const markAsUnread = useCallback(() => {
    if (!isOpen) {
      setHasUnread(true);
    }
  }, [isOpen]);

  return {
    isOpen,
    hasUnread,
    toggleBot,
    closeBot,
    openBot,
    markAsUnread
  };
};