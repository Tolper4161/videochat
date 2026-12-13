import { useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router';

import "./App.css";

import { account } from './api/auth';

import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';

import PageError from './components/PageError/NotFound';
import RequireAuth from './components/RequireAuth/RequireAuth';
import RequireGuest from './components/RequireGuest/RequireGuest';

import {
    setServerErrorHandler
} from './utils/serverError';

function App() {
  const [isAuth, setIsAuth] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [username, setUsername] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    setServerErrorHandler(() => {
      navigate("/error/500", { replace: true });
    });

    return () => setServerErrorHandler(null);
  }, [navigate]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await account();
        setUsername(response.username);

        setIsAuth(true);
      } catch {
        setIsAuth(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <RequireGuest isAuth={isAuth}>
            <LoginPage
              callbackSetIsAuth={setIsAuth}
              callbackSetUsername={setUsername}
            />
          </RequireGuest>
        }
      />

      <Route
        path="/register"
        element={
          <RequireGuest isAuth={isAuth}>
            <RegisterPage
              callbackSetIsAuth={setIsAuth}
              callbackSetUsername={setUsername}
            />
          </RequireGuest>
        }
      />

      <Route
        path="/dashboard"
          element={
            <RequireAuth isAuth={isAuth}>
              <DashboardPage
                username={ username }
                setUsername={ (newUsername: string) => setUsername(newUsername) }
                callbackSetIsAuth={ (isAuth: boolean) => setIsAuth(isAuth) }
              />
            </RequireAuth>
          }
        />

        <Route path="/error/500" element={<PageError code={500} />} />
        
        <Route path="*" element={<PageError code={404} />} />
      </Routes>
    );
}

export default App;
