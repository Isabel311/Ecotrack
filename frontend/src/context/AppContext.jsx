/**
 * AppContext.jsx
 * This file creates a Global State manager using React's Context API.
 * It prevents "prop-drilling" passing variables manually down multiple component layers by
 * making data universally accessible throughout the application.
 */
import { createContext, useContext, useState } from 'react';

// Initialize the Context
const AppContext = createContext();

/**
 * AppProvider Component
 * Wrap your application in this component so children can access the state inside.
 */
export function AppProvider({ children }) {
  // We use this state variable 'mode' to determine if the user is looking at their
  // 'personal' footprint data, or viewing aggregated 'organisation' data.
  const [mode, setMode] = useState('personal'); 

  // A helper function that toggles between the two modes.
  const toggleMode = () => {
    setMode((prev) => (prev === 'personal' ? 'organisation' : 'personal'));
  };

  return (
    // The Provider makes the 'mode' variable and 'toggleMode' function globally available.
    <AppContext.Provider value={{ mode, toggleMode }}>
      {children}
    </AppContext.Provider>
  );
}

/**
 * Custom Hook: useAppContext
 * Provides a cleaner way to consume AppContext in other components.
 * Throws an error if used outside of the Provider wrapper.
 */
export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
