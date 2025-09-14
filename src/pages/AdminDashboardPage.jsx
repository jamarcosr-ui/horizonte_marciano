import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminDashboardPage = () => {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <header className="bg-gray-800 p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Panel de Administración</h1>
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        >
          Cerrar Sesión
        </button>
      </header>
      <div className="flex flex-1">
        <aside className="w-64 bg-gray-800 p-4 border-r border-gray-700">
          <nav>
            <ul>
              <li className="mb-2">
                <Link to="/admin/dashboard" className="block p-2 rounded hover:bg-gray-700">Dashboard</Link>
              </li>
              <li className="mb-2">
                <Link to="/admin/news" className="block p-2 rounded hover:bg-gray-700">Noticias</Link>
              </li>
              <li className="mb-2">
                <Link to="/admin/dashboard" className="block p-2 rounded hover:bg-gray-700">Dashboard</Link>
              </li>
              <li className="mb-2">
                <Link to="/admin/news" className="block p-2 rounded hover:bg-gray-700">Noticias</Link>
              </li>
              <li className="mb-2">
                <Link to="/admin/missions" className="block p-2 rounded hover:bg-gray-700">Misiones</Link>
              </li>
              {/* Add more admin links here */}
            </ul>
          </nav>
        </aside>
        <main className="flex-1 p-6">
          <h2 className="text-3xl font-bold mb-6">Bienvenido al Dashboard de Administración</h2>
          <p>Selecciona una opción del menú lateral para gestionar el contenido.</p>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
