import React, { useState, useCallback, useEffect } from 'react';

type HistoryState<T> = {
  history: T[];
  currentIndex: number;
};

// Function to get initial state from sessionStorage
const getInitialHistoryState = <T>(key: string, initialValue: T): HistoryState<T> => {
  if (typeof window === 'undefined') {
    return { history: [initialValue], currentIndex: 0 };
  }
  try {
    const item = window.sessionStorage.getItem(key);
    if (item) {
      const parsed = JSON.parse(item);
      // Validate the stored data structure
      if (Array.isArray(parsed.history) && parsed.history.length > 0 && typeof parsed.currentIndex === 'number') {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Error reading from sessionStorage", error);
  }
  // Return default state if nothing is stored or data is invalid
  return { history: [initialValue], currentIndex: 0 };
};


export function useHistoryState<T>(key: string, initialValue: T) {
  const [state, setInternalState] = useState<HistoryState<T>>(() => getInitialHistoryState(key, initialValue));

  // Save to sessionStorage whenever state changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
        try {
            window.sessionStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.error("Error writing to sessionStorage", error);
        }
    }
  }, [key, state]);

  const { history, currentIndex } = state;

  const setState = useCallback((value: T | ((prevState: T) => T)) => {
    const currentState = history[currentIndex];
    const newState = value instanceof Function ? value(currentState) : value;
    
    // Prevent adding identical state to history
    if (JSON.stringify(newState) === JSON.stringify(currentState)) {
        return;
    }

    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push(newState);

    setInternalState({
      history: newHistory,
      currentIndex: newHistory.length - 1
    });
  }, [history, currentIndex]);

  const undo = useCallback(() => {
    if (currentIndex > 0) {
      setInternalState(s => ({ ...s, currentIndex: s.currentIndex - 1 }));
    }
  }, [currentIndex]);

  const redo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      setInternalState(s => ({ ...s, currentIndex: s.currentIndex + 1 }));
    }
  }, [currentIndex, history.length]);
  
  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  // The exposed `setResumeData` function should be compatible with React's dispatcher type
  const setResumeData: React.Dispatch<React.SetStateAction<T>> = setState;

  return {
    resumeData: history[currentIndex] ?? initialValue,
    setResumeData,
    undo,
    redo,
    canUndo,
    canRedo,
  };
}