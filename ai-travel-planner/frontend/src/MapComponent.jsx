import { MapContainer, TileLayer, useMap } from "react-leaflet";
import { useState, useEffect } from "react";
import L from "leaflet";

function MapUpdater({ center, zoom }) {
  const map = useMap();

  useEffect(() => {
    if (map && center) {
      map.setView(center, zoom);
    }
  }, [map, center, zoom]);

  return null;
}


const destinationCoordinates = {
  "munnar": [10.0889, 77.0595],
  "munnar, kerala": [10.0889, 77.0595],
  "munnar, india": [10.0889, 77.0595],
  "kerala": [10.8505, 76.2711],
  "goa": [15.2993, 73.8243],
  "goa, india": [15.2993, 73.8243],
  "bangalore": [12.9716, 77.5946],
  "bangalore, karnataka": [12.9716, 77.5946],
  "delhi": [28.7041, 77.1025],
  "delhi, india": [28.7041, 77.1025],
  "mumbai": [19.0760, 72.8777],
  "mumbai, maharashtra": [19.0760, 72.8777],
  "jaipur": [26.9124, 75.7873],
  "jaipur, rajasthan": [26.9124, 75.7873],
  "agra": [27.1767, 78.0081],
  "agra, uttar pradesh": [27.1767, 78.0081],
  "hyderabad": [17.3850, 78.4867],
  "hyderabad, telangana": [17.3850, 78.4867],
  "kochi": [9.9312, 76.2673],
  "kochi, kerala": [9.9312, 76.2673],
  "kochi, india": [9.9312, 76.2673],
  "udaipur": [24.5854, 73.7125],
  "udaipur, rajasthan": [24.5854, 73.7125],
  "shimla": [31.7725, 77.1903],
  "shimla, himachal pradesh": [31.7725, 77.1903],
  "manali": [32.2396, 77.1887],
  "manali, himachal pradesh": [32.2396, 77.1887],
};

function normalizeDestination(destination) {
  return destination
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9, ]/g, "")
    .replace(/\s+/g, " ");
}

function MapComponent({ destination = "Munnar" }) {
  const [center, setCenter] = useState([10.0889, 77.0595]);
  const [zoom, setZoom] = useState(13);
  const [mapError, setMapError] = useState(null);

  useEffect(() => {
    let active = true;
    const normalizedDestination = normalizeDestination(destination);

    const findStaticCoordinates = () => {
      let coords = destinationCoordinates[normalizedDestination];

      if (!coords) {
        const keys = Object.keys(destinationCoordinates).sort((a, b) => b.length - a.length);
        for (const key of keys) {
          if (
            normalizedDestination === key ||
            normalizedDestination.includes(key) ||
            key.includes(normalizedDestination)
          ) {
            coords = destinationCoordinates[key];
            break;
          }
        }
      }

      if (!coords) {
        const firstWord = normalizedDestination.split(",")[0].split(" ")[0];
        coords = destinationCoordinates[firstWord];
      }

      return coords || null;
    };

    const updateMap = async () => {
      let coords = findStaticCoordinates();

      if (!coords && normalizedDestination) {
        try {
          const response = await fetch(
            `http://127.0.0.1:5000/geocode?destination=${encodeURIComponent(destination)}`
          );
          if (response.ok) {
            const result = await response.json();
            if (result?.lat && result?.lon) {
              coords = [parseFloat(result.lat), parseFloat(result.lon)];
            } else {
              setMapError("Could not find coordinates for this destination.");
            }
          } else {
            const body = await response.json().catch(() => ({}));
            setMapError(body.error || "Geocode lookup failed.");
          }
        } catch (err) {
          console.error("Geocoding error:", err);
          setMapError("Geocode lookup failed. Check backend or network.");
        }
      }

      if (!coords) {
        coords = [10.0889, 77.0595];
      }

      if (active) {
        setCenter(coords);
        setZoom(13);
      }
    };

    updateMap();

    return () => {
      active = false;
    };
  }, [destination]);

  return (
    <div className="map-wrapper">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        <MapUpdater center={center} zoom={zoom} />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
      </MapContainer>
      {mapError && (
        <div className="map-error-banner">{mapError}</div>
      )}
    </div>
  );
}

export default MapComponent;