// app/api/wilayah/route.js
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

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const tingkat = searchParams.get('tingkat');
  const parent_id = searchParams.get('parent_id');

  try {
    let query = '';
    let values = [];

    if (tingkat === 'provinsi') {
      query = "SELECT id, nama FROM wilayah_indonesia WHERE tingkat = 'provinsi' ORDER BY nama ASC";
    } else if (parent_id) {
      query = "SELECT id, nama FROM wilayah_indonesia WHERE parent_id = $1 ORDER BY nama ASC";
      values = [parent_id];
    } else {
      return NextResponse.json([]);
    }

    const result = await pool.query(query, values);
    return NextResponse.json(result.rows);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}