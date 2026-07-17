// app/api/wilayah/profile/[id]/route.js
import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export const dynamic = 'force-dynamic';

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres', 
  password: 'postgres', 
  port: 5432,
});

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const query = `
      SELECT 
        id, 
        nama, 
        tingkat,
        ST_Area(geom::geography) / 1000000 AS luas_km2,
        ST_AsGeoJSON(geom) AS geojson,
        ST_AsGeoJSON(ST_Centroid(geom)) AS centroid -- Tambahkan hitung centroid di sini
      FROM wilayah_indonesia 
      WHERE id = $1;
    `;
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return NextResponse.json({ message: "Wilayah tidak ditemukan" }, { status: 404 });
    }

    const data = result.rows[0];
    return NextResponse.json({
      id: data.id,
      nama: data.nama,
      tingkat: data.tingkat,
      luas_km2: parseFloat(data.luas_km2).toFixed(2),
      geojsonData: JSON.parse(data.geojson),
      centroidData: JSON.parse(data.centroid) // Kirim data centroid ke frontend
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}