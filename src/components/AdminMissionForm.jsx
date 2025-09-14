import React, { useState, useEffect } from 'react';

const AdminMissionForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name_es: '',
    name_en: '',
    description_es: '',
    description_en: '',
    image_url: '',
    date_start: '',
    date_end: '',
    status: '',
    show_on_timeline: false,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name_es: initialData.name_es || '',
        name_en: initialData.name_en || '',
        description_es: initialData.description_es || '',
        description_en: initialData.description_en || '',
        image_url: initialData.image_url || '',
        date_start: initialData.date_start ? new Date(initialData.date_start).toISOString().split('T')[0] : '',
        date_end: initialData.date_end ? new Date(initialData.date_end).toISOString().split('T')[0] : '',
        status: initialData.status || '',
        show_on_timeline: initialData.show_on_timeline || false,
      });
    } else {
      setFormData({
        name_es: '',
        name_en: '',
        description_es: '',
        description_en: '',
        image_url: '',
        date_start: '',
        date_end: '',
        status: '',
        show_on_timeline: false,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name_es" className="block text-sm font-medium text-gray-300">Nombre (ES)</label>
        <input type="text" id="name_es" name="name_es" value={formData.name_es} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
      </div>
      <div>
        <label htmlFor="name_en" className="block text-sm font-medium text-gray-300">Nombre (EN)</label>
        <input type="text" id="name_en" name="name_en" value={formData.name_en} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
      </div>
      <div>
        <label htmlFor="description_es" className="block text-sm font-medium text-gray-300">Descripción (ES)</label>
        <textarea id="description_es" name="description_es" value={formData.description_es} onChange={handleChange} rows="5" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required></textarea>
      </div>
      <div>
        <label htmlFor="description_en" className="block text-sm font-medium text-gray-300">Descripción (EN)</label>
        <textarea id="description_en" name="description_en" value={formData.description_en} onChange={handleChange} rows="5" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required></textarea>
      </div>
      <div>
        <label htmlFor="image_url" className="block text-sm font-medium text-gray-300">URL de Imagen</label>
        <input type="text" id="image_url" name="image_url" value={formData.image_url} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
      </div>
      <div>
        <label htmlFor="date_start" className="block text-sm font-medium text-gray-300">Fecha de Inicio</label>
        <input type="date" id="date_start" name="date_start" value={formData.date_start} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
      </div>
      <div>
        <label htmlFor="date_end" className="block text-sm font-medium text-gray-300">Fecha de Fin</label>
        <input type="date" id="date_end" name="date_end" value={formData.date_end} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
      </div>
      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-300">Estado</label>
        <input type="text" id="status" name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
      </div>
      <div className="flex items-center">
        <input type="checkbox" id="show_on_timeline" name="show_on_timeline" checked={formData.show_on_timeline} onChange={handleChange} className="h-4 w-4 text-brand focus:ring-brand border-gray-700 rounded" />
        <label htmlFor="show_on_timeline" className="ml-2 block text-sm text-gray-300">Mostrar en Cronología</label>
      </div>
      <div className="flex justify-end space-x-2">
        <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">Cancelar</button>
        <button type="submit" className="bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded">Guardar</button>
      </div>
    </form>
  );
};

export default AdminMissionForm;
