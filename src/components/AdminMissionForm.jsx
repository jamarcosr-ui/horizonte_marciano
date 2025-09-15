import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { missionTypeDetails, missionTypeKeys } from '../data/missionTypes';
import { missionStatusDetails, missionStatusKeys } from '../data/missionStatuses';
import { MONTH_NAMES } from '../data/martianMonths';

const AdminMissionForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name_es: '',
    name_en: '',
    type: missionTypeKeys[0],
    status: missionStatusKeys[0],
    date_start: '',
    date_end: '',
    summary_es: '',
    summary_en: '',
    content_es: '',
    content_en: '',
    image_file: '',
    show_on_timeline: false,
    sol: '',
    martian_month: MONTH_NAMES[0].es, // Default to the first Martian month (Spanish name)
    martian_year: '',
  });
  const [selectedImageFile, setSelectedImageFile] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name_es: initialData.name_es || '',
        name_en: initialData.name_en || '',
        type: initialData.type || missionTypeKeys[0],
        status: initialData.status || missionStatusKeys[0],
        date_start: initialData.date_start ? new Date(initialData.date_start).toISOString().split('T')[0] : '',
        date_end: initialData.date_end ? new Date(initialData.date_end).toISOString().split('T')[0] : '',
        summary_es: initialData.summary_es || '',
        summary_en: initialData.summary_en || '',
        content_es: initialData.content_es || '',
        content_en: initialData.content_en || '',
        image_file: initialData.image_file || '',
        show_on_timeline: initialData.show_on_timeline || false,
        sol: initialData.sol || '',
        martian_month: initialData.martian_month || MONTH_NAMES[0].es,
        martian_year: initialData.martian_year || '',
      });
      setSelectedImageFile(null);
    } else {
      setFormData({
        name_es: '',
        name_en: '',
        type: missionTypeKeys[0],
        status: missionStatusKeys[0],
        date_start: '',
        date_end: '',
        summary_es: '',
        summary_en: '',
        content_es: '',
        content_en: '',
        image_file: '',
        show_on_timeline: false,
        sol: '',
        martian_month: MONTH_NAMES[0].es,
        martian_year: '',
      });
      setSelectedImageFile(null);
    }
  }, [initialData]);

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

    let finalImageFileName = formData.image_file;

    if (selectedImageFile) {
      const uploadFormData = new FormData();
      uploadFormData.append('image', selectedImageFile);

      try {
        const token = localStorage.getItem('accessToken');
        const response = await axios.post(`${import.meta.env.VITE_API_URL}/admin/upload`, uploadFormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        });
        finalImageFileName = response.data.filePath;
      } catch (error) {
        console.error('Error uploading image:', error);
        alert('Error al subir la imagen.');
        return;
      }
    }

    const dataToSubmit = {
        ...formData,
        image_file: finalImageFileName,
        sol: formData.sol === '' ? null : parseInt(formData.sol, 10),
        martian_year: formData.martian_year === '' ? null : parseInt(formData.martian_year, 10),
        date_start: formData.date_start === '' ? null : formData.date_start,
        date_end: formData.date_end === '' ? null : formData.date_end,
    };
    onSubmit(dataToSubmit);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-4 bg-gray-900 rounded-lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Columna Izquierda */}
        <div className="space-y-4">
          <div>
            <label htmlFor="name_es" className="block text-sm font-medium text-gray-300">Nombre (ES)</label>
            <input type="text" id="name_es" name="name_es" value={formData.name_es} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
          </div>
          <div>
            <label htmlFor="summary_es" className="block text-sm font-medium text-gray-300">Resumen (ES)</label>
            <textarea id="summary_es" name="summary_es" value={formData.summary_es} onChange={handleChange} rows="3" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"></textarea>
          </div>
          <div>
            <label htmlFor="content_es" className="block text-sm font-medium text-gray-300">Contenido (ES)</label>
            <textarea id="content_es" name="content_es" value={formData.content_es} onChange={handleChange} rows="10" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"></textarea>
          </div>
        </div>

        {/* Columna Derecha */}
        <div className="space-y-4">
          <div>
            <label htmlFor="name_en" className="block text-sm font-medium text-gray-300">Nombre (EN)</label>
            <input type="text" id="name_en" name="name_en" value={formData.name_en} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
          </div>
          <div>
            <label htmlFor="summary_en" className="block text-sm font-medium text-gray-300">Resumen (EN)</label>
            <textarea id="summary_en" name="summary_en" value={formData.summary_en} onChange={handleChange} rows="3" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"></textarea>
          </div>
          <div>
            <label htmlFor="content_en" className="block text-sm font-medium text-gray-300">Contenido (EN)</label>
            <textarea id="content_en" name="content_en" value={formData.content_en} onChange={handleChange} rows="10" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"></textarea>
          </div>
        </div>
      </div>

      {/* Campos Adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-gray-700 pt-6 mt-6">
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-300">Tipo de Misión</label>
          <select id="type" name="type" value={formData.type} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white">
            {missionTypeKeys.map(key => (
              <option key={key} value={key}>{missionTypeDetails[key].es}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-300">Estado</label>
          <select id="status" name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white">
            {missionStatusKeys.map(key => (
              <option key={key} value={key}>{missionStatusDetails[key].es}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="image_file" className="block text-sm font-medium text-gray-300">Archivo de Imagen</label>
          <input type="file" id="image_file" name="image_file" onChange={handleImageChange} className="mt-1 block w-full text-white" />
          {formData.image_file && !selectedImageFile && (
            <p className="text-sm text-gray-400 mt-1">Actual: {formData.image_file}</p>
          )}
        </div>
        <div>
          <label htmlFor="date_start" className="block text-sm font-medium text-gray-300">Fecha de Inicio</label>
          <input type="date" id="date_start" name="date_start" value={formData.date_start} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
        <div>
          <label htmlFor="date_end" className="block text-sm font-medium text-gray-300">Fecha de Fin</label>
          <input type="date" id="date_end" name="date_end" value={formData.date_end} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
        <div>
          <label htmlFor="sol" className="block text-sm font-medium text-gray-300">Sol</label>
          <input type="number" id="sol" name="sol" value={formData.sol} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
        <div>
          <label htmlFor="martian_month" className="block text-sm font-medium text-gray-300">Mes Marciano</label>
          <select id="martian_month" name="martian_month" value={formData.martian_month} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white">
            {MONTH_NAMES.map(month => (
              <option key={month.es} value={month.es}>{month.es}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="martian_year" className="block text-sm font-medium text-gray-300">Año Marciano</label>
          <input type="number" id="martian_year" name="martian_year" value={formData.martian_year} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
        </div>
      </div>

      {/* Checkboxes */}
      <div className="flex items-center space-x-6 border-t border-gray-700 pt-6 mt-6">
        <div className="flex items-center">
          <input type="checkbox" id="show_on_timeline" name="show_on_timeline" checked={formData.show_on_timeline} onChange={handleChange} className="h-4 w-4 text-brand focus:ring-brand border-gray-700 rounded" />
          <label htmlFor="show_on_timeline" className="ml-2 block text-sm text-gray-300">Mostrar en Cronología</label>
        </div>
      </div>

      {/* Botones */}
      <div className="flex justify-end space-x-4 pt-6 mt-6">
        <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">Cancelar</button>
        <button type="submit" className="bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded">Guardar</button>
      </div>
    </form>
  );
};

export default AdminMissionForm;