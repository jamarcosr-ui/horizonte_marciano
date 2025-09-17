import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AdminEventForm from '../components/AdminEventForm';

const AdminEventsPage = () => {
  const { isAuthenticated, logout } = useAuth();
  const [events, setEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const API_URL = `${import.meta.env.VITE_API_URL}/api/events`;

  useEffect(() => {
    if (isAuthenticated) {
      fetchEvents();
    }
  }, [isAuthenticated]);

  const fetchEvents = async () => {
    try {
      setError('');
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvents(response.data);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Error al cargar los eventos.');
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        logout();
      }
    }
  };

  const handleCreateOrUpdate = async (eventData) => {
    try {
      setError('');
      const token = localStorage.getItem('accessToken');
      if (editingEvent) {
        // Update existing event
        await axios.put(`${API_URL}/${editingEvent.id}`, eventData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        // Create new event
        await axios.post(API_URL, eventData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setShowForm(false);
      setEditingEvent(null);
      fetchEvents(); // Refresh event list
    } catch (err) {
      console.error('Error saving event:', err);
      setError('Error al guardar el evento.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este evento?')) {
      try {
        setError('');
        const token = localStorage.getItem('accessToken');
        await axios.delete(`${API_URL}/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        fetchEvents(); // Refresh event list
      } catch (err) {
        console.error('Error deleting event:', err);
        setError('Error al eliminar el evento.');
      }
    }
  };

  const startEditing = (eventItem) => {
    setEditingEvent(eventItem);
    setShowForm(true);
  };

  const cancelForm = () => {
    setEditingEvent(null);
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Gestión de Eventos</h2>

      <button
        onClick={() => {
          setEditingEvent(null);
          setShowForm(true);
        }}
        className="bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded mb-6"
      >
        Crear Nuevo Evento
      </button>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {showForm && (
          <AdminEventForm
            initialData={editingEvent}
            onSubmit={handleCreateOrUpdate}
            onCancel={cancelForm}
          />
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-surface/70 backdrop-blur-lg border border-white/10 rounded-lg">
          <thead>
            <tr>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">ID</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Título</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Fecha</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Tipo</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Misión</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Noticia</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {events.map((item) => (
              <tr key={item.id} className="border-t border-white/10">
                <td className="py-3 px-4 whitespace-nowrap">{item.id}</td>
                <td className="py-3 px-4">{item.titulo}</td>
                <td className="py-3 px-4 whitespace-nowrap">{new Date(item.event_datetime).toLocaleDateString()}</td>
                <td className="py-3 px-4">{item.tipo_evento}</td>
                <td className="py-3 px-4">{item.mission_name_es || 'N/A'}</td>
                <td className="py-3 px-4">{item.news_title_es || 'N/A'}</td>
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

export default AdminEventsPage;
