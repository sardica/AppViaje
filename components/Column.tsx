
import React from 'react';
import { Place, DragData } from '../types';
import PlaceCard from './PlaceCard';
import DropIndicator from './DropIndicator';

interface ColumnProps {
  id: string;
  title: string;
  subtitle?: string;
  places: Place[];
  draggedItem: DragData | null;
  dragOverItemId: string | null;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, data: DragData) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>, id: string) => void;
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>, destinationId: string) => void;
}

const Column: React.FC<ColumnProps> = ({ 
    id, title, subtitle, places, draggedItem, dragOverItemId, 
    onDragStart, onDragOver, onDragLeave, onDrop 
}) => {
  const isDraggingOver = dragOverItemId?.startsWith(id);
  
  return (
    <div 
      className={`p-4 rounded-2xl shadow-sm transition-colors w-full h-full ${isDraggingOver ? 'bg-slate-200/80' : 'bg-slate-200/50'}`}
      onDragOver={(e) => onDragOver(e, `${id}-dropzone`)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, id)}
    >
      <div className="mb-4 px-2">
        <h2 className="text-xl font-bold text-slate-700">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      <div className="overflow-y-auto h-[calc(100%-4rem)] pr-1">
        {places.map((place) => {
             const isDragOver = dragOverItemId === place.id;
             return (
                <React.Fragment key={place.id}>
                    {isDragOver && <DropIndicator />}
                    <div
                        onDragOver={(e) => onDragOver(e, place.id)}
                    >
                         <PlaceCard
                            place={place}
                            sourceId={id}
                            isDragging={draggedItem?.placeId === place.id}
                            onDragStart={onDragStart}
                        />
                    </div>
                 </React.Fragment>
            );
        })}
        {dragOverItemId === `${id}-dropzone` && places.length === 0 && (
            <div className="h-32 flex items-center justify-center text-slate-500 border-2 border-dashed border-slate-400 rounded-xl">
                Suelta aquí
            </div>
        )}
      </div>
    </div>
  );
};

export default Column;
