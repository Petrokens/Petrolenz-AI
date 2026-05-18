import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const TbeTqShellContext = createContext(null);

/** Shares live run log state between TbeTqRunner (main) and the layout log rail. */
export function TbeTqShellProvider({ children }) {
  const [shell, setShell] = useState(null);

  const registerShell = useCallback((next) => {
    setShell(next);
    return () => setShell(null);
  }, []);

  const value = useMemo(() => ({ shell, registerShell }), [shell, registerShell]);

  return <TbeTqShellContext.Provider value={value}>{children}</TbeTqShellContext.Provider>;
}

export function useTbeTqShell() {
  const ctx = useContext(TbeTqShellContext);
  if (!ctx) {
    throw new Error('useTbeTqShell must be used within TbeTqShellProvider');
  }
  return ctx;
}
