import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface ProfileModalState {
  isOpen: boolean;
  studentId: string | number | null;
  initialData: any | null;
}

interface ProfileModalContextValue {
  openProfile: (studentId: string | number, initialData?: any) => void;
  closeProfile: () => void;
  state: ProfileModalState;
}

const defaultState: ProfileModalState = {
  isOpen: false,
  studentId: null,
  initialData: null,
};

// Provide a safe default value so the hook never throws outside the provider
const ProfileModalContext = createContext<ProfileModalContextValue>({
  openProfile: () => {},
  closeProfile: () => {},
  state: defaultState,
});

export function ProfileModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProfileModalState>(defaultState);

  const openProfile = useCallback((studentId: string | number, initialData?: any) => {
    setState({ isOpen: true, studentId, initialData: initialData ?? null });
  }, []);

  const closeProfile = useCallback(() => {
    setState(prev => ({ ...prev, isOpen: false }));
  }, []);

  return (
    <ProfileModalContext.Provider value={{ openProfile, closeProfile, state }}>
      {children}
    </ProfileModalContext.Provider>
  );
}

export function useProfileModal(): ProfileModalContextValue {
  return useContext(ProfileModalContext);
}
