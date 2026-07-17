'use client';
import { useEffect } from 'react';
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';

function FixLeafletIcon() {
  useEffect(() => {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }, []);
  return null;
}

function FlyToGeometry({ geojson }) {
  const map = useMap();
  useEffect(() => {
    if (geojson) {
      try {
        const layer = L.geoJSON(geojson);
        map.fitBounds(layer.getBounds(), { padding: [40, 40] });
      } catch (error) {
        console.error("Gagal mengarahkan peta:", error);
      }
    }
  }, [geojson, map]);
  return null;
}

export default function MapComponent({ geojsonData, hasilCari }) {
  const getStyle = () => {
    let color = '#ef4444';
    if (hasilCari?.tingkat) {
      const tingkat = hasilCari.tingkat.toLowerCase();
      if (tingkat === 'provinsi') color = '#3b82f6';
      else if (tingkat === 'kabupaten') color = '#ef4444';
      else if (tingkat === 'kecamatan') color = '#10b981';
      else if (tingkat === 'kelurahan') color = '#f59e0b';
    }
    return {
      color: color,
      weight: 3,
      opacity: 0.9,
      fillColor: color,
      fillOpacity: 0.8
    };
  };

  const getCentroidCoords = () => {
    if (hasilCari?.centroidData?.coordinates) {
      const [lng, lat] = hasilCari.centroidData.coordinates;
      return [lat, lng];
    }
    return null;
  };
  
  const centroidCoords = getCentroidCoords();
  const currentStyle = getStyle();

  return (
    <div className="w-full h-full relative" style={{ minHeight: '500px' }}>
      <style jsx global>{`
        .clean-text-tooltip {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          color: white !important;
          font-weight: bold;
          font-size: 14px;
          text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.8);
        }
        .clean-text-tooltip::before {
          display: none !important;
        }
      `}</style>

      <MapContainer center={[-2.5489, 118.0149]} zoom={5} className="w-full h-full">
        <FixLeafletIcon />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        {geojsonData && (
          <>
            <GeoJSON 
              key={hasilCari?.id || 'geo-key'} 
              data={geojsonData} 
              style={getStyle} 
            />
            <FlyToGeometry geojson={geojsonData} />
            
            {centroidCoords && (
              <CircleMarker 
                center={centroidCoords} 
                radius={8}
                pathOptions={{
                  color: '#ffffff',
                  fillColor: currentStyle.color,
                  fillOpacity: 1,
                  weight: 2
                }}
              >
                <Tooltip 
                  permanent 
                  direction="top" 
                  offset={[0, -10]} 
                  className="clean-text-tooltip"
                >
                  {hasilCari.luas_km2} km²
                </Tooltip>
              </CircleMarker>
            )}
          </>
        )}
      </MapContainer>
    </div>
  );
}