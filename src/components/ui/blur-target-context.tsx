import { createContext, useCallback, useContext, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import type { View } from 'react-native';

type TargetRef = RefObject<ComponentRef<typeof View> | null>;

type RootBlurContextValue = {
  targetRef: TargetRef | undefined;
  setTargetRef: (ref: TargetRef | undefined) => void;
};

const RootBlurContext = createContext<RootBlurContextValue>({
  targetRef: undefined,
  setTargetRef: () => {},
});

export function RootBlurProvider({ children }: { children: ReactNode }) {
  const [targetRef, setTargetState] = useState<TargetRef | undefined>(undefined);
  const setTargetRef = useCallback((ref: TargetRef | undefined) => {
    setTargetState(ref);
  }, []);

  return (
    <RootBlurContext.Provider value={{ targetRef, setTargetRef }}>
      {children}
    </RootBlurContext.Provider>
  );
}

export function useRootBlurTarget() {
  return useContext(RootBlurContext);
}
