import React from 'react';
import { Place, DragData } from '../types';
import MapPinIcon from './icons/MapPinIcon';
import GrabHandleIcon from './icons/GrabHandleIcon';

interface PlaceCardProps {
  place: Place;
  sourceId: string;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, data: DragData) => void;
  onClick: (place: Place) => void;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place, sourceId, isDragging, onDragStart, onClick }) => {
  const getGoogleMapsUrl = (address: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  };
  
  const typeColorClasses = {
    attraction: 'bg-sky-100 text-sky-800',
    terrace: 'bg-amber-100 text-amber-800',
    gourmet: 'bg-rose-100 text-rose-800',
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, { placeId: place.id, sourceId })}
      onClick={() => onClick(place)}
      className={`bg-white rounded-xl shadow-md p-4 mb-4 flex flex-col cursor-pointer active:cursor-grabbing transition-opacity ${isDragging ? 'opacity-50' : 'opacity-100'}`}
    >
      <img src={place.imageUrl} alt={place.name} className="w-full h-32 object-cover rounded-lg mb-3" />
      <div className="flex-grow">
        <div className="flex justify-between items-start">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${typeColorClasses[place.type]}`}>{place.category}</span>
            <div onMouseDown={(e) => e.stopPropagation()} className="cursor-grab">
                <GrabHandleIcon className="text-slate-400 flex-shrink-0" />
            </div>
        </div>
        <h3 className="font-bold text-slate-800 mt-2">{place.name}</h3>
        <p className="text-sm text-slate-600 mt-1">{place.description}</p>
      </div>
      <a
        href={getGoogleMapsUrl(place.address)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-center text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 transition-colors"
        onClick={(e) => e.stopPropagation()} // Prevents drag from starting and modal from opening on link click
      >
        <MapPinIcon className="w-4 h-4" />
        Ver en Mapa
      </a>
    </div>
  );
};

export default PlaceCard;