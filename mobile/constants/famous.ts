import type { ImageSource } from 'expo-image';
import type { Place } from '@/types';

/**
 * Bundled "famous places in India" so the first screen paints instantly, offline, with no API calls.
 * Photos: Wikimedia Commons via Wikipedia (see About → credits). Details/AI guide still load live when a card is opened.
 */
export interface Famous { name: string; region: string; blurb: string; lat: number; lon: number; image: ImageSource }

export const FAMOUS: Famous[] = [
  { name: 'Taj Mahal', region: 'Agra, Uttar Pradesh', blurb: 'The white-marble monument of love, built by Shah Jahan.', lat: 27.1751, lon: 78.0421, image: require('@/assets/places/taj-mahal.jpg') },
  { name: 'Hampi', region: 'Karnataka', blurb: 'Boulder-strewn ruins of the Vijayanagara empire.', lat: 15.335, lon: 76.46, image: require('@/assets/places/hampi.jpg') },
  { name: 'Mysore Palace', region: 'Mysuru, Karnataka', blurb: 'A glittering Indo-Saracenic palace, lit by 100,000 bulbs.', lat: 12.3052, lon: 76.6552, image: require('@/assets/places/mysore-palace.jpg') },
  { name: 'Meenakshi Temple', region: 'Madurai, Tamil Nadu', blurb: 'Towering, rainbow-coloured gopurams of ancient Madurai.', lat: 9.9195, lon: 78.1193, image: require('@/assets/places/meenakshi.jpg') },
  { name: 'Charminar', region: 'Hyderabad, Telangana', blurb: 'The 1591 landmark at the heart of the old city.', lat: 17.3616, lon: 78.4747, image: require('@/assets/places/charminar.jpg') },
  { name: 'Alappuzha', region: 'Kerala', blurb: 'Houseboats drifting through the palm-lined backwaters.', lat: 9.4981, lon: 76.3388, image: require('@/assets/places/alappuzha.jpg') },
  { name: 'Hawa Mahal', region: 'Jaipur, Rajasthan', blurb: 'The pink “Palace of Winds” with 953 tiny windows.', lat: 26.9239, lon: 75.8267, image: require('@/assets/places/hawa-mahal.jpg') },
  { name: 'Varanasi', region: 'Uttar Pradesh', blurb: 'One of the oldest living cities, alive with dawn ghats.', lat: 25.3176, lon: 83.0068, image: require('@/assets/places/varanasi.jpg') },
  { name: 'Golden Temple', region: 'Amritsar, Punjab', blurb: 'Harmandir Sahib, shimmering over its sacred pool.', lat: 31.62, lon: 74.8765, image: require('@/assets/places/golden-temple.jpg') },
  { name: 'Gateway of India', region: 'Mumbai, Maharashtra', blurb: 'The harbour arch that has greeted Mumbai since 1924.', lat: 18.922, lon: 72.8347, image: require('@/assets/places/gateway-of-india.jpg') },
];

export const famousToPlace = (f: Famous): Place => ({ id: `pop:${f.name}`, name: f.name, address: f.region, lat: f.lat, lon: f.lon, category: 'destination', summary: f.blurb });
