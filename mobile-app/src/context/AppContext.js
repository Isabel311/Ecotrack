import { createContext, useContext, useMemo, useState } from 'react';

const AppContext = createContext(null);

const initialCalculator = {
  screen_time: 5,
  usage_type: 'normal',
  charging_freq: 2,
  distance: 20,
  fuel_type: 'petrol',
  prev_screen_time: '',
};

export function AppProvider({ children }) {
  const [calculatorForm, setCalculatorForm] = useState(initialCalculator);
  const [lastResult, setLastResult] = useState(null);
  const [trending, setTrending] = useState(null);

  const value = useMemo(
    () => ({
      calculatorForm,
      setCalculatorForm,
      lastResult,
      setLastResult,
      trending,
      setTrending,
    }),
    [calculatorForm, lastResult, trending]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return context;
}
