// frontend/src/App.js (Corrigido para GitHub Pages)

import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Actions from './components/Actions';
import TaskManagement from './components/TaskManagement';
import MapPage from './components/MapPage';
import Login from './components/Login';
import Eleicoes from './components/Eleicoes';
import Cadastro from './components/Cadastro';
import Financeiro from './components/Financeiro';
import Configuracoes from './components/Configuracoes';
import PrivateRoute from './components/PrivateRoute';

import './styles/Global.css';
import './styles/App.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

// Layout principal que envolve header + sidebar + conteúdo
function DashboardLayout({ isSidebarOpen, toggleSidebar }) {
  return (
    <div className="app-layout">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <div className={`main-content-wrapper ${isSidebarOpen ? 'shifted' : ''}`}>
        <Header isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <BrowserRouter basename="/mandattumMock">
      <Routes>
        {/* Rota Pública */}
        <Route path="/login" element={<Login />} />

        {/* Área privada */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <DashboardLayout
                isSidebarOpen={isSidebarOpen}
                toggleSidebar={toggleSidebar}
              />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="acoes" element={<Actions />} />
          <Route path="gestao-de-tarefas" element={<TaskManagement />} />
          <Route path="mapa" element={<MapPage />} />
          <Route path="financeiro" element={<Financeiro />} />
          <Route path="eleicoes" element={<Eleicoes />} />
          <Route path="cadastro" element={<Cadastro />} />
          <Route path="configuracoes" element={<Configuracoes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
