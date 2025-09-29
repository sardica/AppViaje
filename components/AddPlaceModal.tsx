import React, { useState, useEffect } from 'react';
import { Place, PlaceType } from '../types';
import { GoogleGenAI, Type } from '@google/genai';
import XIcon from './icons/XIcon';
import SparklesIcon from './icons/SparklesIcon';
import SpinnerIcon from './icons/SpinnerIcon';

interface AddPlaceModalProps {
  onClose: () => void;
  onSave: (newPlaceData: Omit<Place, 'id' | 'galleryImages'>) => void;
}

const AddPlaceModal: React.FC<AddPlaceModalProps> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    category: '',
    description: '',
    extendedDescription: '',
    finalAddress: '',
    imageUrl: '',
    type: 'attraction' as PlaceType,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateDetails = async () => {
    if (!formData.name) {
      setError('Por favor, introduce un nombre para el lugar.');
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Un usuario está añadiendo un nuevo lugar a su itinerario de viaje en Sucre, Bolivia. El lugar se llama "${formData.name}". Si se proporciona, su ubicación está cerca de "${formData.address}". Por favor, proporciona los siguientes detalles:
- Una categoría concisa para el lugar (ej: 'Museo Histórico', 'Mirador Panorámico', 'Restaurante Francés').
- Una descripción corta de una frase, adecuada para una vista de lista.
- Un párrafo más detallado (3-4 frases) para una vista de detalle.
- La dirección física corregida y completa del lugar en Sucre.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING, description: "Categoría concisa para el lugar" },
              description: { type: Type.STRING, description: "Descripción corta de una frase" },
              extendedDescription: { type: Type.STRING, description: "Párrafo detallado" },
              address: { type: Type.STRING, description: "Dirección completa y corregida" }
            },
            required: ['category', 'description', 'extendedDescription', 'address']
          }
        }
      });

      const resultText = response.text.trim();
      const result = JSON.parse(resultText);

      setFormData(prev => ({
        ...prev,
        category: result.category || '',
        description: result.description || '',
        extendedDescription: result.extendedDescription || '',
        finalAddress: result.address || '',
      }));

    } catch (err) {
      console.error('Error al generar detalles con IA:', err);
      setError('No se pudieron generar los detalles. Por favor, inténtalo de nuevo o rellénalos manualmente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.imageUrl) {
      setError("El Nombre del lugar y la URL de la imagen son obligatorios.");
      return;
    }
    onSave({
      name: formData.name,
      category: formData.category || 'Lugar Personalizado',
      description: formData.description || 'Un nuevo lugar añadido.',
      extendedDescription: formData.extendedDescription || formData.description || 'Un nuevo lugar añadido.',
      address: formData.finalAddress || formData.address,
      imageUrl: formData.imageUrl,
      type: formData.type,
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-place-title"
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-6 border-b">
            <h2 id="add-place-title" className="text-2xl font-bold text-slate-800">Añadir un Nuevo Lugar</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors" aria-label="Cerrar modal">
                <XIcon className="w-6 h-6" />
            </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg space-y-3">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Nombre del Lugar *</label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                    <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1">Dirección o Zona (Opcional)</label>
                    <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} placeholder="Ej: Cerca de la plaza principal" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <button type="button" onClick={handleGenerateDetails} disabled={isLoading} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-base font-medium text-center text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 transition-colors disabled:bg-blue-400">
                    {isLoading ? <SpinnerIcon className="w-5 h-5" /> : <SparklesIcon className="w-5 h-5" />}
                    {isLoading ? 'Generando...' : 'Generar Detalles con IA'}
                </button>
            </div>
            
            <div className="space-y-3">
                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
                    <input type="text" id="category" name="category" value={formData.category} onChange={handleChange} className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md shadow-sm" />
                </div>
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">Descripción Corta</label>
                    <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={2} className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md shadow-sm"></textarea>
                </div>
                <div>
                    <label htmlFor="extendedDescription" className="block text-sm font-medium text-slate-700 mb-1">Descripción Detallada</label>
                    <textarea id="extendedDescription" name="extendedDescription" value={formData.extendedDescription} onChange={handleChange} rows={4} className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md shadow-sm"></textarea>
                </div>
                 <div>
                    <label htmlFor="finalAddress" className="block text-sm font-medium text-slate-700 mb-1">Dirección Completa</label>
                    <input type="text" id="finalAddress" name="finalAddress" value={formData.finalAddress} onChange={handleChange} className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md shadow-sm" />
                </div>
                 <div>
                    <label htmlFor="imageUrl" className="block text-sm font-medium text-slate-700 mb-1">URL de la Imagen *</label>
                    <input type="url" id="imageUrl" name="imageUrl" value={formData.imageUrl} onChange={handleChange} required placeholder="https://example.com/image.jpg" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                    <label htmlFor="type" className="block text-sm font-medium text-slate-700 mb-1">Tipo de Lugar *</label>
                    <select id="type" name="type" value={formData.type} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                        <option value="attraction">Atracción</option>
                        <option value="terrace">Terraza / Vistas</option>
                        <option value="gourmet">Gourmet / Recomendado</option>
                    </select>
                </div>
            </div>

            {error && <p className="text-sm text-red-600 bg-red-100 p-3 rounded-md">{error}</p>}
            
            <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500">
                    Cancelar
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-700">
                    Guardar Lugar
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default AddPlaceModal;
