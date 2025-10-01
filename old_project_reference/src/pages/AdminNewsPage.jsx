import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AdminNewsForm from '../components/AdminNewsForm';
const AdminNewsPage = () => {
  const { isAuthenticated, logout } = useAuth();
  const [news, setNews] = useState([]);
  const [editingNews, setEditingNews] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const API_URL = `${import.meta.env.VITE_API_URL}/admin/news`;

  useEffect(() => {
    if (isAuthenticated) {
      fetchNews();
    }
  }, [isAuthenticated]);


  const fetchNews = async () => {
    try {
      setError('');
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNews(response.data.news || []);
    } catch (err) {
      console.error('Error fetching news:', err);
      setError('Error al cargar las noticias.');
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        logout(); // Token expired or invalid
      }
    }
  };

  const handleCreateOrUpdate = async (newsData) => {
    try {
      setError('');
      const token = localStorage.getItem('accessToken');
      if (editingNews) {
        // Update existing news
        await axios.put(`${API_URL}/${editingNews.id}`, newsData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } else {
        // Create new news
        await axios.post(API_URL, newsData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
      setShowForm(false);
      setEditingNews(null);
      fetchNews(); // Refresh news list
    } catch (err) {
      console.error('Error saving news:', err);
      setError('Error al guardar la noticia.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta noticia?')) {
      try {
        setError('');
        const token = localStorage.getItem('accessToken');
        await axios.delete(`${API_URL}/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        fetchNews(); // Refresh news list
      } catch (err) {
        console.error('Error deleting news:', err);
        setError('Error al eliminar la noticia.');
      }
    }
  };

  const startEditing = (newsItem) => {
    setEditingNews(newsItem);
    setShowForm(true);
  };

  const cancelForm = () => {
    setEditingNews(null);
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Gestión de Noticias</h2>

      <button
        onClick={() => {
          setEditingNews(null);
          setShowForm(true);
        }}
        className="bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded mb-6"
      >
        Crear Nueva Noticia
      </button>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {showForm && (
        <div className="bg-surface/70 backdrop-blur-lg border border-white/10 rounded-lg p-6 mb-6">
          <h3 className="text-2xl font-bold mb-4">{editingNews ? 'Editar Noticia' : 'Crear Noticia'}</h3>
          <AdminNewsForm
            initialData={editingNews}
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
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Título (ES)</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Fecha</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {news && news.length > 0 ? (
              news.map((item) => (
                <tr key={item.id} className="border-t border-white/10">
                  <td className="py-3 px-4 whitespace-nowrap">{item.id}</td>
                  <td className="py-3 px-4">{item.title_es}</td>
                  <td className="py-3 px-4 whitespace-nowrap">{new Date(item.date).toLocaleDateString()}</td>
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
              ))
            ) : (
              <tr>
                <td colSpan="4" className="py-3 px-4 text-center text-gray-400">No hay noticias disponibles.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminNewsPage;