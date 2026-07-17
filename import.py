import json
import psycopg2
from shapely.geometry import shape

db = "dbname=postgres user=postgres password=postgres host=localhost"

def buat_database():
    conn = psycopg2.connect(db)
    cur = conn.cursor()
    
    # Membuat tabel baru dengan kolom longitude & latitude sesuai saran mentor
    cur.execute("""
        CREATE TABLE wilayah_indonesia (
            id VARCHAR(50) PRIMARY KEY,
            nama VARCHAR(255) NOT NULL,
            tingkat VARCHAR(50) NOT NULL,
            parent_id VARCHAR(10),
            longitude DOUBLE PRECISION,
            latitude DOUBLE PRECISION,
            geom GEOMETRY(Geometry, 4326)
        );
    """)
    
    # Membuat Spatial Index untuk kolom geom
    cur.execute("CREATE INDEX idx_wilayah_indonesia_geom ON wilayah_indonesia USING GIST(geom);")
    
    conn.commit()
    cur.close()
    conn.close()
    print("Database Berhasil Dibuat")

def import_geojson(file_path, tingkat):
    conn = psycopg2.connect(db)
    cur = conn.cursor()

    print(f"Sedang mengimpor {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        raw_data = json.load(f)

    for item in raw_data:
        id_wilayah = item.get('code')
        nama = item.get('name')
        
        lon_x = item.get('x')  # longitude
        lat_y = item.get('y')  # latitude
        
        parent_id = None
        if tingkat == 'kabupaten':
            parent_id = item.get('adm1_code')
        elif tingkat == 'kecamatan':
            parent_id = item.get('adm2_code')
        elif tingkat == 'kelurahan':
            parent_id = item.get('adm3_code')

        try:
            coordinates_str = item.get('coordinates')
            if not coordinates_str:
                continue
            
            feature_collection = json.loads(coordinates_str)
            feature = feature_collection['features'][0]
            
            geometry_str = feature['geometry']
            if isinstance(geometry_str, str):
                geometry_obj = json.loads(geometry_str)
            else:
                geometry_obj = geometry_str
                
            geom = shape(geometry_obj)
            wkt_geom = geom.wkt

            cur.execute("""
                INSERT INTO wilayah_indonesia (id, nama, tingkat, parent_id, longitude, latitude, geom)
                VALUES (%s, %s, %s, %s, %s, %s, ST_GeomFromText(%s, 4326));
            """, (id_wilayah, nama, tingkat, parent_id, lon_x, lat_y, wkt_geom))
            
        except Exception as e:
            print(f"Gagal memproses wilayah {nama} ({id_wilayah}): {e}")
            conn.rollback()
            continue

    conn.commit()
    cur.close()
    conn.close()
    print(f"Selesai mengimpor {file_path}!\n")

if __name__ == "__main__":
    buat_database()
    import_geojson('data/adm1.json', 'provinsi')
    import_geojson('data/adm2.json', 'kabupaten')
    import_geojson('data/adm3.json', 'kecamatan')

    for file_part in ['adm4_1.json', 'adm4_2.json', 'adm4_3.json']:
        import_geojson(f'data/{file_part}', 'kelurahan')

    print("Berhasil")