import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DemoRequestModal } from '../components/DemoRequestModal';

const DemoRequestContext = createContext(null);

export function DemoRequestProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState('marketing-cta');

  const openDemoRequest = useCallback((nextSource = 'marketing-cta') => {
    setSource(nextSource);
    setOpen(true);
  }, []);

  const closeDemoRequest = useCallback(() => setOpen(false), []);

  const value = useMemo(() => ({ openDemoRequest }), [openDemoRequest]);

  return (
    <DemoRequestContext.Provider value={value}>
      {children}
      <DemoRequestModal open={open} onClose={closeDemoRequest} source={source} />
    </DemoRequestContext.Provider>
  );
}

export function useDemoRequest() {
  const context = useContext(DemoRequestContext);
  if (!context) {
    throw new Error('useDemoRequest must be used within DemoRequestProvider');
  }
  return context;
}
