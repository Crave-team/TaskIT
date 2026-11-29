import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext';
import { ApiProvider } from './context/ApiContext';
import { TaskProvider } from './context/TaskContext';
import { AuthProvider } from './context/AuthContext';
import { ProfileProvider } from './context/ProfileContext';
import { TourProvider } from './context/TourContext';
import { GroupProvider } from './context/GroupContext';
import ProductTour from './components/onboarding/ProductTour';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <ApiProvider>
        <AuthProvider>
          <ProfileProvider>
            <TaskProvider>
              <GroupProvider>
                <TourProvider>
                  <App />
                  <ProductTour />
                </TourProvider>
              </GroupProvider>
            </TaskProvider>
          </ProfileProvider>
        </AuthProvider>
        </ApiProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
