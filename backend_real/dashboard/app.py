# Minimal Streamlit app for quick exports / views (optional — Metabase is primary)
import streamlit as st
import pandas as pd
import psycopg2
import os

DB_URL = os.getenv('DATABASE_URL', 'postgres://scrap:scrap@localhost:5432/pricesdb')

def get_df(from_date, to_date):
    conn = psycopg2.connect(DB_URL)
    df = pd.read_sql_query("SELECT * FROM prices WHERE checkin_date BETWEEN %s AND %s ORDER BY checkin_date", conn, params=(from_date, to_date))
    conn.close()
    return df

st.title("Export / Quick Views — Quinta Penha de França vs Concorrência")
col1, col2 = st.columns(2)
from_date = col1.date_input("From")
to_date = col2.date_input("To")
if st.button("Load"):
    df = get_df(str(from_date), str(to_date))
    st.write(df.head(200))
    csv = df.to_csv(index=False).encode('utf-8')
    st.download_button("Download CSV", data=csv, file_name="prices.csv", mime="text/csv")
