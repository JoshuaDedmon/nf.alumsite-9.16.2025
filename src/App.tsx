import React, { useState, useEffect } from 'react';
import { supabase, getFaviconUrl } from './services/supabase';
import LoginPage from './components/LoginPage';
import MapPage from './components/MapPage';
import './App.css';

function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Inactivity timer
  useEffect(() => {
    let inactivityTimeout: number;
    
    const resetInactivityTimer = () => {
      clearTimeout(inactivityTimeout);
      inactivityTimeout = window.setTimeout(async () => {
        await supabase.auth.signOut();
      }, 60 * 60 * 1000); // 1 hour
    };

    // Reset timer on user activity
    const handleActivity = () => {
      if (session) {
        resetInactivityTimer();
      }
    };

    // Set up event listeners
    if (session) {
      resetInactivityTimer();
      ['mousedown', 'keydown', 'touchstart', 'mousemove'].forEach(event => {
        document.addEventListener(event, handleActivity);
      });
    }

    return () => {
      clearTimeout(inactivityTimeout);
      ['mousedown', 'keydown', 'touchstart', 'mousemove'].forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, [session]);

  useEffect(() => {
    // Set favicon from Supabase storage
    getFaviconUrl().then(url => {
      const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (favicon) {
        favicon.href = url;
      }
    });

    // Check for active session on component mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Set up auth listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {session ? <MapPage session={session} /> : <LoginPage />}
    </div>
  );
}

export default App;