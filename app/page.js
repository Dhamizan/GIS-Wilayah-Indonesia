// app/page.js
'use client';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-gray-100">Memuat Peta...</div>
});

export default function Home() {
  const [provinsi, setProvinsi] = useState([]);
  const [kabupaten, setKabupaten] = useState([]);
  const [kecamatan, setKecamatan] = useState([]);
  const [kelurahan, setKelurahan] = useState([]);

  const [selectedProv, setSelectedProv] = useState('');
  const [selectedKab, setSelectedKab] = useState('');
  const [selectedKec, setSelectedKec] = useState('');
  const [selectedKel, setSelectedKel] = useState('');

  const [hasilCari, setHasilCari] = useState(null);

  useEffect(() => {
    fetch('/api/wilayah?tingkat=provinsi')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setProvinsi(data);
        } else {
          console.error("Respon API Provinsi bukan Array:", data);
          setProvinsi([]);
        }
      })
      .catch(err => {
        console.error("Gagal mengambil data provinsi:", err);
        setProvinsi([]);
      });
  }, []);

  const handleProvChange = (e) => {
    const id = e.target.value;
    setSelectedProv(id);
    setSelectedKab(''); setSelectedKec(''); setSelectedKel(''); // Reset ke bawah
    setKabupaten([]); setKecamatan([]); setKelurahan([]);
    if (id) {
      fetch(`/api/wilayah?parent_id=${id}`).then(res => res.json()).then(data => setKabupaten(data));
    }
  };

  const handleKabChange = (e) => {
    const id = e.target.value;
    setSelectedKab(id);
    setSelectedKec(''); setSelectedKel('');
    setKecamatan([]); setKelurahan([]);
    if (id) {
      fetch(`/api/wilayah?parent_id=${id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setKecamatan(data);
          } else {
            setKecamatan([]);
          }
        })
        .catch(err => console.error(err));
    }
  };

  const handleKecChange = (e) => {
    const id = e.target.value;
    setSelectedKec(id);
    setSelectedKel('');
    setKelurahan([]);
    if (id) {
      fetch(`/api/wilayah?parent_id=${id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setKelurahan(data);
          } else {
            setKelurahan([]);
          }
        })
        .catch(err => console.error(err));
    }
  };

  const handleCari = () => {
    const targetId = selectedKel || selectedKec || selectedKab || selectedProv;
    
    if (!targetId) {
      return alert('Silakan pilih minimal tingkat Provinsi!');
    }

    fetch(`/api/wilayah/profile/${targetId}`)
      .then(res => res.json())
      .then(data => setHasilCari(data))
      .catch(err => console.error(err));
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50 text-gray-800">
      <div className="w-[360px] bg-white p-6 shadow-xl z-[1000] flex flex-col justify-between border-r border-gray-200">
        <div>
          <h1 className="text-xl font-bold text-gray-900 mb-6">GeoGIS Indonesia</h1>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1">Provinsi</label>
              <select className="w-full border border-gray-300 rounded-lg p-2 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={selectedProv} onChange={handleProvChange}>
                <option value="">-- Pilih Provinsi --</option>
                {provinsi?.map?.(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1">Kabupaten / Kota</label>
              <select className="w-full border border-gray-300 rounded-lg p-2 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100" value={selectedKab} onChange={handleKabChange} disabled={!selectedProv}>
                <option value="">-- Pilih Kabupaten --</option>
                {kabupaten?.map?.(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1">Kecamatan</label>
              <select className="w-full border border-gray-300 rounded-lg p-2 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100" value={selectedKec} onChange={handleKecChange} disabled={!selectedKab}>
                <option value="">-- Pilih Kecamatan --</option>
                {kecamatan?.map?.(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1">Desa / Kelurahan</label>
              <select className="w-full border border-gray-300 rounded-lg p-2 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100" value={selectedKel} onChange={e => setSelectedKel(e.target.value)} disabled={!selectedKec}>
                <option value="">-- Pilih Kelurahan --</option>
                {kelurahan?.map?.(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </select>
            </div>
          </div>

          <button onClick={handleCari} className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg transition duration-200 shadow-md">
            Cari Wilayah
          </button>
        </div>

        {/* {hasilCari && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-inner mt-4">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Hasil Analisis Spasial</h2>
            <div className="text-sm space-y-1.5">
              <p><span className="text-gray-500 font-medium">Nama:</span> <span className="font-semibold text-gray-900">{hasilCari.nama}</span></p>
              <p><span className="text-gray-500 font-medium">Kode BPS:</span> <span className="font-mono text-gray-700">{hasilCari.id}</span></p>
              <p><span className="text-gray-500 font-medium">Luas Wilayah:</span> <span className="text-lg font-bold text-green-600">{hasilCari.luas_km2} km²</span></p>
            </div>
          </div>
        )} */}
      </div>

      <div className="flex-1 h-full w-full relative">
        <MapComponent geojsonData={hasilCari?.geojsonData} hasilCari={hasilCari} />
      </div>
    </div>
  );
}