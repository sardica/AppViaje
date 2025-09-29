import React, { useState, useCallback, useEffect } from 'react';
import { Place, ItineraryDay, DragData } from './types';
import { initialPlaces } from './data';
import Column from './components/Column';
import PlaceDetailModal from './components/PlaceDetailModal';
import AddPlaceModal from './components/AddPlaceModal';

// Define keys for localStorage
const PLACES_STORAGE_KEY = 'sucre_itinerary_places';
const ITINERARY_STORAGE_KEY = 'sucre_itinerary_itinerary';

// Define the default empty itinerary state
const defaultItineraryState: ItineraryDay[] = [
    { day: 1, title: 'Día 1', places: [] },
    { day: 2, title: 'Día 2', places: [] },
    { day: 3, title: 'Día 3', places: [] },
    { day: 4, title: 'Día 4', places: [] },
    { day: 5, title: 'Día 5', places: [] },
];

const App: React.FC = () => {
  const [places, setPlaces] = useState<Place[]>(() => {
    try {
      const savedPlaces = localStorage.getItem(PLACES_STORAGE_KEY);
      return savedPlaces ? JSON.parse(savedPlaces) : initialPlaces;
    } catch (error) {
      console.error("Error loading places from localStorage:", error);
      return initialPlaces; // Fallback to initial data on error
    }
  });

  const [itinerary, setItinerary] = useState<ItineraryDay[]>(() => {
    try {
      const savedItinerary = localStorage.getItem(ITINERARY_STORAGE_KEY);
      return savedItinerary ? JSON.parse(savedItinerary) : defaultItineraryState;
    } catch (error) {
      console.error("Error loading itinerary from localStorage:", error);
      return defaultItineraryState; // Fallback to default on error
    }
  });

  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Effect to save state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(PLACES_STORAGE_KEY, JSON.stringify(places));
      localStorage.setItem(ITINERARY_STORAGE_KEY, JSON.stringify(itinerary));
    } catch (error) {
      console.error("Error saving state to localStorage:", error);
    }
  }, [places, itinerary]);


  const [draggedItem, setDraggedItem] = useState<DragData | null>(null);
  const [dragOverItemId, setDragOverItemId] = useState<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent<HTMLDivElement>, data: DragData) => {
    setDraggedItem(data);
    e.dataTransfer.setData('application/json', JSON.stringify(data));
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>, id: string) => {
    e.preventDefault();
    setDragOverItemId(id);
  }, []);
  
  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    setDragOverItemId(null);
  }, []);


  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>, destinationId: string) => {
    e.preventDefault();
    setDragOverItemId(null);
    const data: DragData = JSON.parse(e.dataTransfer.getData('application/json'));
    if (!data) return;

    const { placeId, sourceId } = data;

    // Find the place being dragged
    let placeToMove: Place | undefined;
    if (sourceId === 'priority') {
      placeToMove = places.find(p => p.id === placeId);
    } else {
      const sourceDay = itinerary.find(d => `day-${d.day}` === sourceId);
      placeToMove = sourceDay?.places.find(p => p.id === placeId);
    }
    if (!placeToMove) return;

    // Remove from source
    let newPlaces = [...places];
    let newItinerary = JSON.parse(JSON.stringify(itinerary));

    if (sourceId === 'priority') {
      newPlaces = newPlaces.filter(p => p.id !== placeId);
    } else {
      const sourceDayIndex = newItinerary.findIndex((d: ItineraryDay) => `day-${d.day}` === sourceId);
      if (sourceDayIndex !== -1) {
        newItinerary[sourceDayIndex].places = newItinerary[sourceDayIndex].places.filter((p: Place) => p.id !== placeId);
      }
    }

    // Add to destination
    const dropTargetId = dragOverItemId || `${destinationId}-dropzone`;
    if (destinationId === 'priority') {
        const dropIndex = dropTargetId.endsWith('-dropzone') ? newPlaces.length : newPlaces.findIndex(p => p.id === dropTargetId);
        newPlaces.splice(dropIndex, 0, placeToMove);
    } else {
      const destDayIndex = newItinerary.findIndex((d: ItineraryDay) => `day-${d.day}` === destinationId);
      if (destDayIndex !== -1) {
        if (dropTargetId.endsWith('-dropzone')) {
           newItinerary[destDayIndex].places.push(placeToMove);
        } else {
            const dropIndex = newItinerary[destDayIndex].places.findIndex((p: Place) => p.id === dropTargetId);
            newItinerary[destDayIndex].places.splice(dropIndex, 0, placeToMove);
        }
      }
    }

    setPlaces(newPlaces);
    setItinerary(newItinerary);
    setDraggedItem(null);
  }, [places, itinerary, dragOverItemId]);

  const handleCardClick = (place: Place) => {
    setSelectedPlace(place);
  };

  const handleCloseModal = () => {
    setSelectedPlace(null);
  };
  
  const handleOpenAddModal = () => setIsAddModalOpen(true);
  const handleCloseAddModal = () => setIsAddModalOpen(false);

  const handleSaveNewPlace = (newPlaceData: Omit<Place, 'id' | 'galleryImages'>) => {
      const newPlace: Place = {
          ...newPlaceData,
          id: `custom-${Date.now()}`,
          galleryImages: [newPlaceData.imageUrl], // Use main image as the only gallery image
      };
      setPlaces(prevPlaces => [newPlace, ...prevPlaces]);
      setIsAddModalOpen(false);
  };

  return (
    <>
      <div className="min-h-screen text-slate-800 p-4 sm:p-6 lg:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Planificador de Viaje a Sucre</h1>
          <p className="mt-2 text-lg text-slate-600 max-w-2xl mx-auto">
            Arrastra los lugares de interés a tu itinerario de 5 días. ¡Organiza tu aventura en la Ciudad Blanca!
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]">
          <div className="lg:col-span-1 h-full">
              <Column
                  id="priority"
                  title="Lugares para Visitar"
                  subtitle="Prioriza y añade nuevos lugares"
                  places={places}
                  draggedItem={draggedItem}
                  dragOverItemId={dragOverItemId}
                  onDragStart={handleDragStart}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onCardClick={handleCardClick}
                  onOpenAddModal={handleOpenAddModal}
              />
          </div>
          
          <div className="lg:col-span-3 h-full">
              <div className="p-4 rounded-2xl bg-white/60 shadow-lg h-full">
                   <h2 className="text-2xl font-bold text-slate-800 mb-4 px-2">Tu Itinerario de 5 Días</h2>
                   <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 h-[calc(100%-3rem)]">
                      {itinerary.map(day => (
                          <Column
                              key={day.day}
                              id={`day-${day.day}`}
                              title={day.title}
                              places={day.places}
                              draggedItem={draggedItem}
                              dragOverItemId={dragOverItemId}
                              onDragStart={handleDragStart}
                              onDragOver={handleDragOver}
                              onDragLeave={handleDragLeave}
                              onDrop={handleDrop}
                              onCardClick={handleCardClick}
                          />
                      ))}
                   </div>
              </div>
          </div>
        </main>
      </div>
      {isAddModalOpen && (
        <AddPlaceModal
            onClose={handleCloseAddModal}
            onSave={handleSaveNewPlace}
        />
      )}
      {selectedPlace && (
        <PlaceDetailModal place={selectedPlace} onClose={handleCloseModal} />
      )}
    </>
  );
};

export default App;