
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';

interface TrackingContextType {
  externalId: string | null;
}

const TrackingContext = createContext<TrackingContextType | undefined>(undefined);

const generateExternalId = () => {
    return `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const TrackingProvider = ({ children }: { children: ReactNode }) => {
  const [externalId, setExternalId] = useLocalStorage<string | null>('externalId', null);

  useEffect(() => {
    if (!externalId) {
      setExternalId(generateExternalId());
    }
  }, [externalId, setExternalId]);

  return (
    <TrackingContext.Provider value={{ externalId }}>
      {children}
    </TrackingContext.Provider>
  );
};

export const useTracking = () => {
  const context = useContext(TrackingContext);
  if (context === undefined) {
    throw new Error('useTracking must be used within a TrackingProvider');
  }
  return context;
};
