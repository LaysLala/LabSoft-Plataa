import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  role: string | null;
  login: string | null;
  email: string | null;
  setAuth: (user: User, session: Session, role: string, login: string, email: string) => void;
  logout: () => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      session: null,
      role: null,
      login: null,
      email: null,
      setAuth: (user, session, role, login, email) => set({ user, session, role, login, email }),
      logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, session: null, role: null, login: null, email: null });
      },
      initialize: async () => {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role, login, email')
            .eq('user_id', session.user.id)
            .single();
          
          if (profile) {
            set({
              user: session.user,
              session,
              role: profile.role,
              login: profile.login,
              email: profile.email
            });
          }
        }
        
        supabase.auth.onAuthStateChange(async (event, session) => {
          if (event === 'SIGNED_IN' && session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('role, login, email')
              .eq('user_id', session.user.id)
              .single();
            
            if (profile) {
              set({
                user: session.user,
                session,
                role: profile.role,
                login: profile.login,
                email: profile.email
              });
            }
          } else if (event === 'SIGNED_OUT') {
            set({ user: null, session: null, role: null, login: null, email: null });
          }
        });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
