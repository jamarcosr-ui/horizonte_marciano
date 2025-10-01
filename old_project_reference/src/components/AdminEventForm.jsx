import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Import axios
import { AsyncPaginate } from 'react-select-async-paginate'; // Import AsyncPaginate
import { useAuth } from '../context/AuthContext'; // Assuming AuthContext is needed for token
import { MONTH_NAMES } from '../data/martianMonths'; // Import Martian month names

const eventTypes = [
  'Lanzamiento',
  'Aterrizaje',
  'Descubrimiento',
  'Inicio de Misión',
  'Fin de Misión',
  'Hito Científico',
  'Otro',
];

const AdminEventForm = ({ initialData, onSubmit, onCancel }) => { // Added initialData prop
  const { isAuthenticated, logout } = useAuth(); // Use isAuthenticated and logout
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [selectedNews, setSelectedNews] = useState(null);
  const [selectedMission, setSelectedMission] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const MISSIONS_API_URL = `${API_BASE_URL}/admin/missions`;
  const NEWS_API_URL = `${API_BASE_URL}/admin/news`;

  const [formData, setFormData] = useState({
    titulo: '',
    event_date: '', // Still needed for the date input
    event_time: '', // Still needed for the time input
    tipo_evento: eventTypes[0],
    descripcion: '',
    mission_id: '',
    news_id: '',
    sol: '',
    martian_month: '',
    martian_year: '',
  });

  useEffect(() => {
    if (initialData) {
      const eventDateTime = initialData.event_datetime ? new Date(initialData.event_datetime) : null;
      setFormData({
        titulo: initialData.titulo || '',
        event_date: eventDateTime ? eventDateTime.toISOString().split('T')[0] : '',
        event_time: eventDateTime ? eventDateTime.toTimeString().split(' ')[0].substring(0, 5) : '',
        tipo_evento: initialData.tipo_evento || eventTypes[0],
        descripcion: initialData.descripcion || '',
        mission_id: initialData.mission_id || '',
        news_id: initialData.news_id || '',
        sol: initialData.sol || '',
        martian_month: initialData.martian_month || '',
        martian_year: initialData.martian_year || '',
      });
    } else {
      setFormData({
        titulo: '',
        event_date: '',
        event_time: '',
        tipo_evento: eventTypes[0],
        descripcion: '',
        mission_id: '',
        news_id: '',
        sol: '',
        martian_month: '',
        martian_year: '',
      });
    }
  }, [initialData]);

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated) {
        setLoadingData(false);
        return;
      }

      setLoadingData(true);
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          logout();
          setLoadingData(false);
          return;
        }

        const promises = [];

        if (initialData && initialData.news_id) {
          promises.push(axios.get(`${API_BASE_URL}/news/${initialData.news_id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }).then(response => setSelectedNews(response.data)));
        }

        if (initialData && initialData.mission_id) {
          promises.push(axios.get(`${API_BASE_URL}/missions/${initialData.mission_id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }).then(response => setSelectedMission(response.data)));
        }

        await Promise.all(promises);

      } catch (err) {
        console.error('Error fetching initial selected data:', err);
        setError('Error al cargar datos iniciales.');
        if (err.response && (err.response.status === 401 || err.response.status === 403)) {
          logout();
          return; 
        }
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [isAuthenticated, logout, initialData]); // Depend on isAuthenticated, logout, and initialData

  const loadNewsOptions = async (search, loadedOptions, { page }) => {
    if (!isAuthenticated) return { options: [], hasMore: false };

    const token = localStorage.getItem('accessToken');
    if (!token) {
      logout();
      return { options: [], hasMore: false };
    }

    try {
      const response = await axios.get(NEWS_API_URL, {
        headers: { Authorization: `Bearer ${token}` },
        params: { search, page, limit: 10 }, // Request 10 items per page
      });
      console.log('News API Response:', response.data);
  
      const newsOptions = response.data.news ? response.data.news.map(newsItem => ({
        value: newsItem.id,
        label: newsItem.title_es,
      })) : [];
  
      return {
        options: newsOptions,
        hasMore: response.data.page * response.data.limit < response.data.total,
        additional: { page: page + 1 },
      };
    } catch (err) {
      console.error('Error loading news options:', err);
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        logout();
      }
      return { options: [], hasMore: false };
    }
  };

  const loadMissionOptions = async (search, loadedOptions, { page }) => {
    if (!isAuthenticated) return { options: [], hasMore: false };

    const token = localStorage.getItem('accessToken');
    if (!token) {
      logout();
      return { options: [], hasMore: false };
    }

    try {
      const response = await axios.get(MISSIONS_API_URL, {
        headers: { Authorization: `Bearer ${token}` },
        params: { search, page, limit: 10 }, // Request 10 items per page
      });
      console.log('Mission API Response:', response.data);
  
      const missionOptions = response.data.missions ? response.data.missions.map(missionItem => ({
        value: missionItem.id,
        label: missionItem.name_es,
      })) : [];
  
      return {
        options: missionOptions,
        hasMore: response.data.page * response.data.limit < response.data.total,
        additional: { page: page + 1 },
      };
    } catch (err) {
      console.error('Error loading mission options:', err);
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        logout();
      }
      return { options: [], hasMore: false };
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name}, Value: ${value}`); // Add this line
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = { ...formData };
    if (dataToSend.event_date && dataToSend.event_time) {
      const [year, month, day] = dataToSend.event_date.split('-').map(Number);
      const [hours, minutes] = dataToSend.event_time.split(':').map(Number);

      const localDate = new Date(year, month - 1, day, hours, minutes);
      dataToSend.event_datetime = localDate.toISOString(); // Assign to event_datetime
    }
    delete dataToSend.event_date; // Remove old event_date
    delete dataToSend.event_time; // Remove old event_time
    onSubmit(dataToSend);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="relative z-50 bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
        <h3 className="text-xl font-bold text-white mb-4">Añadir Nuevo Evento</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="titulo" className="block text-sm font-medium text-gray-300">Título del Evento</label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              value={formData.titulo}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white" 
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="event_date" className="block text-sm font-medium text-gray-300">Fecha del Evento</label>
              <input
                type="date"
                id="event_date"
                name="event_date"
                value={formData.event_date}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="event_time" className="block text-sm font-medium text-gray-300">Hora</label>
              <input
                type="time"
                id="event_time"
                name="event_time"
                value={formData.event_time}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              />
            </div>
            <div>
              <label htmlFor="tipo_evento" className="block text-sm font-medium text-gray-300">Tipo de Evento</label>
              <select
                id="tipo_evento"
                name="tipo_evento"
                value={formData.tipo_evento}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              >
                {eventTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-300">Descripción (Opcional)</label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              rows="3"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
            ></textarea>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="sol" className="block text-sm font-medium text-gray-300">Sol Marciano (Opcional)</label>
              <input
                type="number"
                id="sol"
                name="sol"
                value={formData.sol}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              />
            </div>
            <div>
              <label htmlFor="martian_month" className="block text-sm font-medium text-gray-300">Mes Marciano (Opcional)</label>
              <select
                id="martian_month"
                name="martian_month"
                value={formData.martian_month}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              >
                <option value="">-- Seleccionar Mes --</option>
                {MONTH_NAMES.map((month) => (
                  <option key={month.es} value={month.es}>
                    {month.es}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="martian_year" className="block text-sm font-medium text-gray-300">Año Marciano (Opcional)</label>
              <input
                type="number"
                id="martian_year"
                name="martian_year"
                value={formData.martian_year}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              />
            </div>
          </div>

          {loadingData ? (
            <p className="text-white">Cargando misiones y noticias...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mission_id" className="block text-sm font-medium text-gray-300">Misión Relacionada (Opcional)</label>
                <AsyncPaginate
                  id="mission_id"
                  name="mission_id"
                  value={selectedMission ? { value: selectedMission.id, label: selectedMission.name_es } : null}
                  loadOptions={loadMissionOptions}
                  onChange={(selectedOption) => {
                    setFormData((prev) => ({ ...prev, mission_id: selectedOption ? selectedOption.value : '' }));
                    setSelectedMission(selectedOption ? { id: selectedOption.value, name_es: selectedOption.label } : null);
                  }}
                  debounceTimeout={300}
                  isClearable
                  placeholder="-- Buscar y Seleccionar Misión --"
                  additional={{ page: 1 }}
                  styles={{
                    control: (provided) => ({
                      ...provided,
                      backgroundColor: '#4A5568',
                      borderColor: '#4A5568',
                      color: 'white',
                    }),
                    singleValue: (provided) => ({
                      ...provided,
                      color: 'white',
                    }),
                    input: (provided) => ({
                      ...provided,
                      color: 'white',
                    }),
                    placeholder: (provided) => ({
                      ...provided,
                      color: '#A0AEC0',
                    }),
                    option: (provided, state) => ({
                      ...provided,
                      backgroundColor: state.isSelected ? '#2B6CB0' : state.isFocused ? '#2D3748' : '#4A5568',
                      color: 'white',
                    }),
                    menu: (provided) => ({
                      ...provided,
                      backgroundColor: '#4A5568',
                    }),
                  }}
                />
              </div>
              <div>
                <label htmlFor="news_id" className="block text-sm font-medium text-gray-300">Noticia Relacionada (Opcional)</label>
                <AsyncPaginate
                  id="news_id"
                  name="news_id"
                  value={selectedNews ? { value: selectedNews.id, label: selectedNews.title_es } : null}
                  loadOptions={loadNewsOptions}
                  onChange={(selectedOption) => {
                    setFormData((prev) => ({ ...prev, news_id: selectedOption ? selectedOption.value : '' }));
                    setSelectedNews(selectedOption ? { id: selectedOption.value, title_es: selectedOption.label } : null);
                  }}
                  debounceTimeout={300} // Debounce search input
                  isClearable
                  placeholder="-- Buscar y Seleccionar Noticia --"
                  additional={{ page: 1 }} // Initial page for pagination
                  styles={{
                    control: (provided) => ({
                      ...provided,
                      backgroundColor: '#4A5568',
                      borderColor: '#4A5568',
                      color: 'white',
                    }),
                    singleValue: (provided) => ({
                      ...provided,
                      color: 'white',
                    }),
                    input: (provided) => ({
                      ...provided,
                      color: 'white',
                    }),
                    placeholder: (provided) => ({
                      ...provided,
                      color: '#A0AEC0',
                    }),
                    option: (provided, state) => ({
                      ...provided,
                      backgroundColor: state.isSelected ? '#2B6CB0' : state.isFocused ? '#2D3748' : '#4A5568',
                      color: 'white',
                    }),
                    menu: (provided) => ({
                      ...provided,
                      backgroundColor: '#4A5568',
                    }),
                  }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">
              Cancelar
            </button>
            <button type="submit" className="bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded">
              Guardar Evento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminEventForm;