import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AdminMissionForm from '../components/AdminMissionForm';

const AdminMissionsPage = () => {
  const { isAuthenticated, logout } = useAuth();
  const [missions, setMissions] = useState([]);
  const [editingMission, setEditingMission] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const API_URL = `${import.meta.env.VITE_API_URL}/admin/missions`;

  useEffect(() => {
    if (isAuthenticated) {
      fetchMissions();
    }
  }, [isAuthenticated]);

  const fetchMissions = async () => {
    try {
      setError('');
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setMissions(response.data);
    } catch (err) {
      console.error('Error fetching missions:', err);
      setError('Error al cargar las misiones.');
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        logout(); // Token expired or invalid
      }
    }
  };

  const handleCreateOrUpdate = async (missionData) => {
    try {
      setError('');
      const token = localStorage.getItem('accessToken');
      if (editingMission) {
        // Update existing mission
        await axios.put(`${API_URL}/${editingMission.id}`, missionData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } else {
        // Create new mission
        await axios.post(API_URL, missionData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
      setShowForm(false);
      setEditingMission(null);
      fetchMissions(); // Refresh missions list
    } catch (err) {
      console.error('Error saving mission:', err);
      setError('Error al guardar la misión.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta misión?')) {
      try {
        setError('');
        const token = localStorage.getItem('accessToken');
        await axios.delete(`${API_URL}/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        fetchMissions(); // Refresh missions list
      } catch (err) {
        console.error('Error deleting mission:', err);
        setError('Error al eliminar la misión.');
      }
    }
  };

  const startEditing = (missionItem) => {
    setEditingMission(missionItem);
    setShowForm(true);
  };

  const cancelForm = () => {
    setEditingMission(null);
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Gestión de Misiones</h2>

      <button
        onClick={() => {
          setEditingMission(null);
          setShowForm(true);
        }}
        className="bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded mb-6"
      >
        Crear Nueva Misión
      </button>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {showForm && (
        <div className="bg-surface/70 backdrop-blur-lg border border-white/10 rounded-lg p-6 mb-6">
          <h3 className="text-2xl font-bold mb-4">{editingMission ? 'Editar Misión' : 'Crear Misión'}</h3>
          <AdminMissionForm
            initialData={editingMission}
            onSubmit={handleCreateOrUpdate}
            onCancel={cancelForm}
          />
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-surface/70 backdrop-blur-lg border border-white/10 rounded-lg">
          <thead>
            <tr>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">ID</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Nombre (ES)</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Fecha Inicio</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Estado</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {missions.map((item) => (
              <tr key={item.id} className="border-t border-white/10">
                <td className="py-3 px-4 whitespace-nowrap">{item.id}</td>
                <td className="py-3 px-4">{item.name_es}</td>
                <td className="py-3 px-4 whitespace-nowrap">{new Date(item.date_start).toLocaleDateString()}</td>
                <td className="py-3 px-4">{item.status}</td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <button
                    onClick={() => startEditing(item)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 px-3 rounded text-sm mr-2"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-sm"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminMissionsPage;
