import { createContext, useContext } from 'react';

type SessionActions = { signOut: () => void };

const SessionContext = createContext<SessionActions | null>(null);

/** Given by RootNavigator, which owns the session. */
export const SessionProvider = SessionContext.Provider;

/** Signs the patient out: forgets the saved session and returns to sign-in. */
export function useSignOut() {
  const actions = useContext(SessionContext);
  if (!actions) throw new Error('useSignOut must be used inside SessionProvider');
  return actions.signOut;
}
