import React, { useState, useEffect } from 'react';

const AdminNewsForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title_es: '',
    title_en: '',
    content_es: '',
    content_en: '',
    image_url: '',
    date: '',
    tags: '',
    show_on_timeline: false,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title_es: initialData.title_es || '',
        title_en: initialData.title_en || '',
        content_es: initialData.content_es || '',
        content_en: initialData.content_en || '',
        image_url: initialData.image_url || '',
        date: initialData.date ? new Date(initialData.date).toISOString().split('T')[0] : '',
        tags: initialData.tags ? initialData.tags.join(', ') : '',
        show_on_timeline: initialData.show_on_timeline || false,
      });
    } else {
      setFormData({
        title_es: '',
        title_en: '',
        content_es: '',
        content_en: '',
        image_url: '',
        date: '',
        tags: '',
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
    const dataToSubmit = {
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
    };
    onSubmit(dataToSubmit);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="title_es" className="block text-sm font-medium text-gray-300">Título (ES)</label>
        <input type="text" id="title_es" name="title_es" value={formData.title_es} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
      </div>
      <div>
        <label htmlFor="title_en" className="block text-sm font-medium text-gray-300">Título (EN)</label>
        <input type="text" id="title_en" name="title_en" value={formData.title_en} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
      </div>
      <div>
        <label htmlFor="content_es" className="block text-sm font-medium text-gray-300">Contenido (ES)</label>
        <textarea id="content_es" name="content_es" value={formData.content_es} onChange={handleChange} rows="5" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required></textarea>
      </div>
      <div>
        <label htmlFor="content_en" className="block text-sm font-medium text-gray-300">Contenido (EN)</label>
        <textarea id="content_en" name="content_en" value={formData.content_en} onChange={handleChange} rows="5" className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required></textarea>
      </div>
      <div>
        <label htmlFor="image_url" className="block text-sm font-medium text-gray-300">URL de Imagen</label>
        <input type="text" id="image_url" name="image_url" value={formData.image_url} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
      </div>
      <div>
        <label htmlFor="date" className="block text-sm font-medium text-gray-300">Fecha</label>
        <input type="date" id="date" name="date" value={formData.date} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" required />
      </div>
      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-gray-300">Etiquetas (separadas por comas)</label>
        <input type="text" id="tags" name="tags" value={formData.tags} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white" />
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

export default AdminNewsForm;
