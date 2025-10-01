import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Import axios for file upload
import { useAuth } from '../context/AuthContext'; // Import useAuth

const AdminNewsForm = ({ initialData, onSubmit, onCancel }) => {
  const { isAuthenticated, logout } = useAuth(); // Use isAuthenticated and logout
  const [formData, setFormData] = useState({
    title_es: '',
    title_en: '',
    excerpt_es: '',
    excerpt_en: '',
    content_es: '',
    content_en: '',
    image_file: '',
    date: '',
    tag: '',
    hero: false,
    sol: '',
    martian_month: '',
    martian_year: '',
  });
  const [selectedImageFile, setSelectedImageFile] = useState(null); // To store the file object
  const [linkedEvents, setLinkedEvents] = useState([]); // New state for linked events
  const [eventsLoading, setEventsLoading] = useState(false); // New state for events loading
  const [eventsError, setEventsError] = useState(''); // New state for events error

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (initialData) {
      setFormData({
        title_es: initialData.title_es || '',
        title_en: initialData.title_en || '',
        excerpt_es: initialData.excerpt_es || '',
        excerpt_en: initialData.excerpt_en || '',
        content_es: initialData.content_es || '',
        content_en: initialData.content_en || '',
        image_file: initialData.image_file || '',
        date: initialData.date ? new Date(initialData.date).toISOString().split('T')[0] : '',
        tag: initialData.tag || '',
        hero: initialData.hero || false,
        sol: initialData.sol || '',
        martian_month: initialData.martian_month || '',
        martian_year: initialData.martian_year || '',
      });
      setSelectedImageFile(null); // Clear selected file on initialData change

      // Fetch linked events if initialData has an ID
      if (initialData.id) {
        const fetchLinkedEvents = async () => {
          setEventsLoading(true);
          setEventsError('');
          try {
            const response = await axios.get(`${API_BASE_URL}/api/events?news_id=${initialData.id}`);
            setLinkedEvents(response.data);
          } catch (err) {
            console.error('Error fetching linked events:', err);
            setEventsError('Error al cargar eventos relacionados.');
          } finally {
            setEventsLoading(false);
          }
        };
        fetchLinkedEvents();
      } else {
        setLinkedEvents([]); // Clear linked events if no initialData.id
      }
    } else {
      // Reset form for new entry
      setFormData({
        title_es: '',
        title_en: '',
        excerpt_es: '',
        excerpt_en: '',
        content_es: '',
        content_en: '',
        image_file: '',
        date: '',
        tag: '',
        hero: false,
        sol: '',
        martian_month: '',
        martian_year: '',
      });
      setSelectedImageFile(null);
      setLinkedEvents([]); // Clear linked events for new form
    }
  }, [initialData, API_BASE_URL]); // Added API_BASE_URL to dependencies

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    setSelectedImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalImageFileName = formData.image_file; // Keep existing filename if no new file selected

    if (selectedImageFile) {
      const uploadFormData = new FormData();
      uploadFormData.append('image', selectedImageFile); // 'image' is the field name expected by Multer

      try {
        const token = localStorage.getItem('accessToken');
        const response = await axios.post(`${API_BASE_URL}/admin/upload`, uploadFormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        });
        finalImageFileName = response.data.filePath; // Get the filename from the backend response
      } catch (error) {
        console.error('Error uploading image:', error);
        alert('Error al subir la imagen.'); // Inform user about upload error
        return; // Stop submission if image upload fails
      }
    }

    const dataToSubmit = {
      ...formData,
      image_file: finalImageFileName, // Use the new filename or existing one
      sol: formData.sol === '' ? null : parseInt(formData.sol, 10),
      martian_year: formData.martian_year === '' ? null : parseInt(formData.martian_year, 10),
    };
    onSubmit(dataToSubmit);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-4 bg-gray-900 rounded-lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Columna Izquierda */}
        <div className="space-y-4">
          <div>
            <label htmlFor="title_es" className="block text-sm font-medium text-gray-300">Título (ES)</label>
            <input type="text" id="title_es" name="title_es" value={formData.title_es} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
          </div>
          <div>
            <label htmlFor="excerpt_es" className="block text-sm font-medium text-gray-300">Resumen (ES)</label>
            <textarea id="excerpt_es" name="excerpt_es" value={formData.excerpt_es} onChange={handleChange} rows="3" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"></textarea>
          </div>
          <div>
            <label htmlFor="content_es" className="block text-sm font-medium text-gray-300">Contenido (ES)</label>
            <textarea id="content_es" name="content_es" value={formData.content_es} onChange={handleChange} rows="10" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required></textarea>
          </div>
        </div>

        {/* Columna Derecha */}
        <div className="space-y-4">
          <div>
            <label htmlFor="title_en" className="block text-sm font-medium text-gray-300">Título (EN)</label>
            <input type="text" id="title_en" name="title_en" value={formData.title_en} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
          </div>
          <div>
            <label htmlFor="excerpt_en" className="block text-sm font-medium text-gray-300">Resumen (EN)</label>
            <textarea id="excerpt_en" name="excerpt_en" value={formData.excerpt_en} onChange={handleChange} rows="3" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"></textarea>
          </div>
          <div>
            <label htmlFor="content_en" className="block text-sm font-medium text-gray-300">Contenido (EN)</label>
            <textarea id="content_en" name="content_en" value={formData.content_en} onChange={handleChange} rows="10" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required></textarea>
          </div>
        </div>
      </div>

      {/* Campos Adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-gray-700 pt-6 mt-6">
        <div>
          <label htmlFor="image_file" className="block text-sm font-medium text-gray-300">Archivo de Imagen</label>
          <input type="file" id="image_file" name="image_file" onChange={handleImageChange} className="mt-1 block w-full text-white" />
          {formData.image_file && !selectedImageFile && (
            <p className="text-sm text-gray-400 mt-1">Actual: {formData.image_file}</p>
          )}
        </div>
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-300">Fecha Terrestre</label>
          <input type="date" id="date" name="date" value={formData.date} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
        <div>
          <label htmlFor="tag" className="block text-sm font-medium text-gray-300">Etiqueta</label>
          <input type="text" id="tag" name="tag" value={formData.tag} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
        <div>
          <label htmlFor="sol" className="block text-sm font-medium text-gray-300">Sol</label>
          <input type="number" id="sol" name="sol" value={formData.sol} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
        <div>
          <label htmlFor="martian_month" className="block text-sm font-medium text-gray-300">Mes Marciano</label>
          <input type="text" id="martian_month" name="martian_month" value={formData.martian_month} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
        <div>
          <label htmlFor="martian_year" className="block text-sm font-medium text-gray-300">Año Marciano</label>
          <input type="number" id="martian_year" name="martian_year" value={formData.martian_year} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
      </div>

      {/* Checkboxes */}
      <div className="flex items-center space-x-6 border-t border-gray-700 pt-6 mt-6">
          <div className="flex items-center">
            <input type="checkbox" id="hero" name="hero" checked={formData.hero} onChange={handleChange} className="h-4 w-4 text-brand focus:ring-brand border-gray-700 rounded" />
            <label htmlFor="hero" className="ml-2 block text-sm text-gray-300">Marcar como Noticia Hero</label>
          </div>
      </div>

      {/* Sección de Eventos Relacionados */}
      {initialData && initialData.id && (
        <div className="border-t border-gray-700 pt-6 mt-6">
          <h4 className="text-lg font-bold text-white mb-4">Eventos Relacionados</h4>
          {eventsLoading ? (
            <p className="text-white">Cargando eventos...</p>
          ) : eventsError ? (
            <p className="text-red-500">{eventsError}</p>
          ) : linkedEvents.length > 0 ? (
            <ul className="list-disc list-inside text-gray-300">
              {linkedEvents.map(event => (
                <li key={event.id} className="mb-2">
                  <a href={`/admin/events/edit/${event.id}`} className="text-blue-400 hover:text-blue-300 underline">
                    {event.titulo} - {new Date(event.event_datetime).toLocaleDateString()}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400">No hay eventos relacionados con esta noticia.</p>
          )}
        </div>
      )}

      {/* Botones */}
      <div className="flex justify-end space-x-4 pt-6 mt-6">
        <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">Cancelar</button>
        <button type="submit" className="bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded">Guardar</button>
      </div>
    </form>
  );
};

export default AdminNewsForm;