import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate
} from 'react-router-dom';

import { useAuthStore } from './store/useAuthStore';
import { ConfigProvider } from './components/ConfigContext';

import Sidebar from './components/Sidebar';
import Header from './components/Header';

import Agendamentos from './Pages/Agendamentos';
import Relatorios from './Pages/Relatorios';
import Atendimento from './Pages/Atendimento';
import Dashboard from './components/dashboard/Dashboard';
import GestaoBI from './components/gestao-bi/GestaoBI';
import Administration from './components/Administracao/Administration-puro';
import LoginScreen from './components/LoginScreen';

import './App.css';

/* ============================
   PROTECTED ROUTE
============================ */
const ProtectedRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

/* ============================
   Redirect HOME
============================ */
const HomeRedirect = () => {
  const token = useAuthStore((s) => s.token);

  return token
    ? <Navigate to="/dashboard" replace />
    : <Navigate to="/login" replace />;
};

/* ============================
   Conteúdo principal
============================ */
const AppContent = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div
      className={`app-container ${
        isLoginPage ? 'no-sidebar' : isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'
      }`}
    >

      {!isLoginPage && (
        <Header isSidebarOpen={isSidebarOpen} />
      )}

      <div className="main-layout">

        {!isLoginPage && (
          <Sidebar
            isOpen={isSidebarOpen}
            onToggle={toggleSidebar}
          />
        )}

        <main
          className={`content ${
            !isSidebarOpen && !isLoginPage
              ? 'sidebar-closed'
              : isLoginPage
              ? 'full-width'
              : ''
          }`}
        >
          <Routes>

            {/* Redirect raiz */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Login */}
            <Route path="/login" element={<LoginScreen />} />

            {/* Rotas protegidas */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/atendimento"
              element={
                <ProtectedRoute>
                  <Atendimento />
                </ProtectedRoute>
              }
            />

            <Route
              path="/agendamentos"
              element={
                <ProtectedRoute>
                  <Agendamentos />
                </ProtectedRoute>
              }
            />

            <Route
              path="/relatorios"
              element={
                <ProtectedRoute>
                  <Relatorios />
                </ProtectedRoute>
              }
            />

            {/* <Route
              path="/gestaoBI"
              element={
                <ProtectedRoute>
                  <GestaoBI />
                </ProtectedRoute>
              }
            /> */}

            <Route
              path="/administracao"
              element={
                <ProtectedRoute>
                  <Administration />
                </ProtectedRoute>
              }
            />

          </Routes>
        </main>
      </div>
    </div>
  );
};

/* ============================
   APP ROOT
============================ */
const App = () => {
  return (
    <ConfigProvider>
      <Router>
        <AppContent />
      </Router>
    </ConfigProvider>
  );
};

export default App;