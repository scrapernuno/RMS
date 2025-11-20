# api/main.py - minimal FastAPI for exports and compare
import os, io
from fastapi import FastAPI, Query
import psycopg2
import pandas as pd
from fastapi.responses import StreamingResponse

app = FastAPI()
DB_URL = os.getenv('DATABASE_URL', 'postgres://scrap:scrap@localhost:5432/pricesdb')

def query_df(q, params=None):
    conn = psycopg2.connect(DB_URL)
    df = pd.read_sql_query(q, conn, params=params)
    conn.close()
    return df

@app.get('/compare')
def compare(from_date: str, to_date: str):
    q = """
    SELECT checkin_date, hotel_name, MIN(price) AS min_price, AVG(price) AS avg_price
    FROM prices
    WHERE checkin_date BETWEEN %s AND %s
    GROUP BY checkin_date, hotel_name
    ORDER BY checkin_date, min_price
    """
    df = query_df(q, (from_date, to_date))
    return df.to_dict(orient='records')

@app.get('/export.xlsx')
def export(from_date: str = Query(...), to_date: str = Query(...)):
    q = "SELECT * FROM prices WHERE checkin_date BETWEEN %s AND %s ORDER BY checkin_date"
    df = query_df(q, (from_date, to_date))
    bio = io.BytesIO()
    df.to_excel(bio, index=False)
    bio.seek(0)
    return StreamingResponse(bio, media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                             headers={'Content-Disposition':'attachment; filename=prices_export.xlsx'})
