import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { User } from '../types/database.types';
import CityDetailsPanel from './CityDetailsPanel';

const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [0, -41]
});

interface Location {
  city: string;
  state: string;
  lat: number;
  lng: number;
  users: User[];
}

interface MapComponentProps {
  users: User[];
  currentUser: User;
  showMyCohort: boolean;
  selectedMajor: string;
  onUserUpdate: (user: User) => void;
}

const MapBounds = ({ locations }: { locations: Location[] }) => {
  const map = useMap();
  const hasSetInitialBounds = useRef(false);
  
  useEffect(() => {
    if (!hasSetInitialBounds.current) {
      if (locations.length > 0) {
        const bounds = L.latLngBounds(locations.map(loc => [loc.lat, loc.lng]));
        map.fitBounds(bounds, { padding: [50, 50] });
      } else {
        map.setView([39.8283, -98.5795], 4);
      }
      hasSetInitialBounds.current = true;
    }
  }, [locations, map]);
  
  return null;
};

const nonContiguousStates = ['AK', 'HI', 'PR', 'GU', 'VI', 'MP', 'AS'];

const cityCoordinates: Record<string, Record<string, [number, number]>> = {
  "AL": {
    "Birmingham": [33.5207, -86.8025],
    "Montgomery": [32.3792, -86.3077],
    "Mobile": [30.6954, -88.0399]
  },
  "AR": {
    "Little Rock": [34.7465, -92.2896],
    "Bentonville": [36.3729, -94.2088]
  },
  "AZ": {
    "Phoenix": [33.4484, -112.0740],
    "Tucson": [32.2226, -110.9747],
    "Mesa": [33.4152, -111.8315]
  },
  "CA": {
    "Los Angeles": [34.0522, -118.2437],
    "San Francisco": [37.7749, -122.4194],
    "San Diego": [32.7157, -117.1611],
    "Sacramento": [38.5816, -121.4944],
    "San Jose": [37.3382, -121.8863]
  },
  "CO": {
    "Denver": [39.7392, -104.9903],
    "Colorado Springs": [38.8339, -104.8214],
    "Boulder": [40.0150, -105.2705]
  },
  "CT": {
    "Hartford": [41.7658, -72.6734],
    "New Haven": [41.3083, -72.9279]
  },
  "DC": {
    "Washington": [38.9072, -77.0369]
  },
  "DE": {
    "Dover": [39.1582, -75.5244],
    "Wilmington": [39.7447, -75.5484]
  },
  "FL": {
    "Jacksonville": [30.3322, -81.6557],
    "Miami": [25.7617, -80.1918],
    "Orlando": [28.5383, -81.3792],
    "Tampa": [27.9506, -82.4572]
  },
  "GA": {
    "Atlanta": [33.7490, -84.3880],
    "Savannah": [32.0809, -81.0912],
    "Augusta": [33.4735, -82.0105]
  },
  "IA": {
    "Des Moines": [41.5868, -93.6250],
    "Cedar Rapids": [41.9779, -91.6656]
  },
  "ID": {
    "Boise": [43.6150, -116.2023],
    "Idaho Falls": [43.4916, -112.0339]
  },
  "IL": {
    "Chicago": [41.8781, -87.6298],
    "Springfield": [39.7817, -89.6501],
    "Rockford": [42.2711, -89.0937]
  },
  "IN": {
    "Indianapolis": [39.7684, -86.1581],
    "Fort Wayne": [41.0793, -85.1394]
  },
  "KS": {
    "Kansas City": [39.1141, -94.6275],
    "Wichita": [37.6872, -97.3301],
    "Topeka": [39.0473, -95.6752]
  },
  "KY": {
    "Louisville": [38.2527, -85.7585],
    "Lexington": [38.0406, -84.5037]
  },
  "LA": {
    "New Orleans": [29.9511, -90.0715],
    "Baton Rouge": [30.4515, -91.1871]
  },
  "MA": {
    "Boston": [42.3601, -71.0589],
    "Worcester": [42.2626, -71.8023]
  },
  "MD": {
    "Baltimore": [39.2904, -76.6122],
    "Annapolis": [38.9784, -76.4922]
  },
  "ME": {
    "Portland": [43.6591, -70.2568],
    "Augusta": [44.3106, -69.7795]
  },
  "MI": {
    "Detroit": [42.3314, -83.0458],
    "Grand Rapids": [42.9634, -85.6681]
  },
  "MN": {
    "Minneapolis": [44.9778, -93.2650],
    "St. Paul": [44.9537, -93.0900]
  },
  "MO": {
    "St. Louis": [38.6270, -90.1994],
    "Kansas City": [39.0997, -94.5786]
  },
  "MS": {
    "Jackson": [32.2988, -90.1848],
    "Biloxi": [30.3944, -88.8853]
  },
  "MT": {
    "Helena": [46.5891, -112.0391],
    "Billings": [45.7833, -108.5007]
  },
  "NC": {
    "Raleigh": [35.7796, -78.6382],
    "Charlotte": [35.2271, -80.8431]
  },
  "ND": {
    "Bismarck": [46.8083, -100.7837],
    "Fargo": [46.8772, -96.7898]
  },
  "NE": {
    "Lincoln": [40.8136, -96.7026],
    "Omaha": [41.2565, -95.9345]
  },
  "NH": {
    "Concord": [43.2081, -71.5376],
    "Manchester": [42.9956, -71.4548]
  },
  "NJ": {
    "Trenton": [40.2206, -74.7597],
    "Newark": [40.7357, -74.1724]
  },
  "NM": {
    "Santa Fe": [35.6870, -105.9378],
    "Albuquerque": [35.0844, -106.6504]
  },
  "NV": {
    "Carson City": [39.1638, -119.7674],
    "Las Vegas": [36.1699, -115.1398]
  },
  "NY": {
    "New York City": [40.7128, -74.0060],
    "New York": [40.7128, -74.0060],
    "Albany": [42.6526, -73.7562],
    "Buffalo": [42.8864, -78.8784]
  },
  "OH": {
    "Columbus": [39.9612, -82.9988],
    "Cleveland": [41.4993, -81.6944]
  },
  "OK": {
    "Oklahoma City": [35.4676, -97.5164],
    "Tulsa": [36.1540, -95.9928]
  },
  "OR": {
    "Portland": [45.5155, -122.6789],
    "Salem": [44.9429, -123.0351]
  },
  "PA": {
    "Harrisburg": [40.2732, -76.8867],
    "Philadelphia": [39.9526, -75.1652]
  },
  "RI": {
    "Providence": [41.8240, -71.4128],
    "Newport": [41.4901, -71.3128]
  },
  "SC": {
    "Columbia": [34.0007, -81.0348],
    "Charleston": [32.7765, -79.9311]
  },
  "SD": {
    "Pierre": [44.3683, -100.3509],
    "Sioux Falls": [43.5446, -96.7311]
  },
  "TN": {
    "Nashville": [36.1627, -86.7816],
    "Memphis": [35.1495, -90.0490]
  },
  "TX": {
    "Austin": [30.2672, -97.7431],
    "Dallas-Fort Worth": [32.7767, -97.0970],
    "Houston": [29.7604, -95.3698],
    "San Antonio": [29.4241, -98.4936],
    "El Paso": [31.7619, -106.4850]
  },
  "UT": {
    "Salt Lake City": [40.7608, -111.8910],
    "Provo": [40.2338, -111.6585]
  },
  "VA": {
    "Richmond": [37.5407, -77.4360],
    "Virginia Beach": [36.8529, -75.9780]
  },
  "VT": {
    "Montpelier": [44.2601, -72.5754],
    "Burlington": [44.4759, -73.2121]
  },
  "WA": {
    "Seattle": [47.6062, -122.3321],
    "Spokane": [47.6587, -117.4260]
  },
  "WI": {
    "Madison": [43.0731, -89.4012],
    "Milwaukee": [43.0389, -87.9065]
  },
  "WV": {
    "Charleston": [38.3498, -81.6326],
    "Huntington": [38.4192, -82.4452]
  },
  "WY": {
    "Cheyenne": [41.1400, -104.8202],
    "Casper": [42.8501, -106.3252]
  }
};

const MapComponent: React.FC<MapComponentProps> = ({ 
  users, 
  currentUser, 
  showMyCohort, 
  selectedMajor,
  onUserUpdate 
}) => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const filteredUsers = users
      .filter(user => user.visible !== false)
      .filter(user => !showMyCohort || user.cohort === currentUser.cohort)
      .filter(user => !selectedMajor || user.major?.toLowerCase().includes(selectedMajor.toLowerCase()));

    const locationMap = new Map<string, Location>();
    
    filteredUsers.forEach(user => {
      if (user.city === 'Remote' || user.state === 'Remote' || 
          nonContiguousStates.includes(user.state) || !user.state || !user.city) {
        return;
      }

      const cityName = ['Dallas', 'Fort Worth'].includes(user.city) ? 'Dallas-Fort Worth' : user.city;
      const key = `${cityName}-${user.state}`;
      
      if (cityCoordinates[user.state]?.[cityName]) {
        if (!locationMap.has(key)) {
          const coords = cityCoordinates[user.state][cityName];
          locationMap.set(key, {
            city: cityName,
            state: user.state,
            lat: coords[0],
            lng: coords[1],
            users: [user]
          });
        } else {
          locationMap.get(key)!.users.push(user);
        }
      }
    });
    
    setLocations(Array.from(locationMap.values()));
    setLoading(false);
  }, [users, showMyCohort, currentUser.cohort, selectedMajor]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#4d1979]"></div>
      </div>
    );
  }

  return (
    <>
      <MapContainer 
        center={[39.8283, -98.5795]} 
        zoom={4} 
        style={{ height: 'calc(100vh - 64px)', width: '100%', marginTop: '64px' }}
        zoomControl={false}
        ref={mapRef}
      >
        <TileLayer
          attribution=''
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapBounds locations={locations} />
        
        {locations.map((location, idx) => (
          <Marker 
            key={`${location.city}-${location.state}-${idx}`} 
            position={[location.lat, location.lng]}
            icon={userIcon}
            eventHandlers={{
              click: () => setSelectedLocation(location)
            }}
          />
        ))}
      </MapContainer>

      {selectedLocation && (
        <CityDetailsPanel
          city={selectedLocation.city}
          state={selectedLocation.state}
          users={selectedLocation.users}
          onClose={() => setSelectedLocation(null)}
          currentUser={currentUser}
          onUserUpdate={onUserUpdate}
        />
      )}
    </>
  );
};

export default MapComponent;