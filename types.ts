
export type PlaceType = 'attraction' | 'terrace' | 'gourmet';

export interface Place {
  id: string;
  category: string;
  name: string;
  description: string;
  address: string;
  imageUrl: string;
  type: PlaceType;
}

export interface ItineraryDay {
  day: number;
  title: string;
  places: Place[];
}

export interface DragData {
  placeId: string;
  sourceId: string; // e.g., 'priority' or 'day-1'
}
