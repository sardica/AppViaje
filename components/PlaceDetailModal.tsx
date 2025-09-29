import React, { useState, useEffect } from 'react';
import { Place } from '../types';
import MapPinIcon from './icons/MapPinIcon';
import XIcon from './icons/XIcon';

interface PlaceDetailModalProps {
  place: Place;
  onClose: () => void;
}

const PlaceDetailModal: React.FC<PlaceDetailModalProps> = ({ place, onClose }) => {
  const [activeImage, setActiveImage] = useState(place.galleryImages[0] || place.imageUrl);
  
  const typeColorClasses = {
    attraction: 'bg-sky-100 text-sky-800',
    terrace: 'bg-amber-100 text-amber-800',
    gourmet: 'bg-rose-100 text-rose-800',
  };

  const getGoogleMapsUrl = (address: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col lg:flex-row animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full lg:w-1/2 p-6 flex flex-col">
            <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-lg mb-4">
                 <img src={activeImage} alt={place.name} className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
            </div>
            <div className="flex space-x-2">
                {place.galleryImages.map((img, index) => (
                    <img
                        key={index}
                        src={img}
                        alt={`${place.name} thumbnail ${index + 1}`}
                        className={`w-1/3 h-20 object-cover rounded-md cursor-pointer border-4 ${activeImage === img ? 'border-blue-500' : 'border-transparent'} hover:border-blue-400 transition-all`}
                        onClick={() => setActiveImage(img)}
                    />
                ))}
            </div>
        </div>
        
        <div className="w-full lg:w-1/2 p-6 flex flex-col overflow-y-auto">
          <div className="flex-grow">
            <div className="flex justify-between items-start mb-2">
                <span className={`text-sm font-semibold px-3 py-1 rounded-full ${typeColorClasses[place.type]}`}>{place.category}</span>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
                    <XIcon className="w-6 h-6" />
                </button>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 mb-3">{place.name}</h2>
            <p className="text-slate-600 leading-relaxed">{place.extendedDescription}</p>
            <div className="mt-4 flex items-start gap-2 text-slate-500">
                <MapPinIcon className="w-5 h-5 mt-1 flex-shrink-0" />
                <span>{place.address}</span>
            </div>
          </div>
          <a
            href={getGoogleMapsUrl(place.address)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-base font-medium text-center text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 transition-colors"
          >
            <MapPinIcon className="w-5 h-5" />
            Ver en Mapa
          </a>
        </div>
      </div>
      {/* Fix: Replaced non-standard 'style jsx' tag with a standard 'style' tag to fix type error. This syntax is specific to Next.js and not supported in a standard React app. */}
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes scale-in {
            from { transform: scale(0.95); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
        .animate-scale-in { animation: scale-in 0.2s ease-out; }
      `}</style>
    </div>
  );
};

export default PlaceDetailModal;