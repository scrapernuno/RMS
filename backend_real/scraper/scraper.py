# scraper/scraper.py - minimal skeleton using Playwright
import asyncio, os, yaml
from datetime import datetime
from playwright.async_api import async_playwright
import psycopg2
from psycopg2.extras import execute_values

DB_URL = os.getenv("DATABASE_URL", "postgres://scrap:scrap@localhost:5432/pricesdb")

def load_hotels(path="hotels.yml"):
    with open(path, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)

async def fetch_price(page, url):
    await page.goto(url)
    await page.wait_for_load_state("networkidle")
    # NOTE: selectors vary — adjust after inspecting booking.com HTML
    try:
        el = await page.query_selector('[data-testid="price-and-discounted-price"]') or await page.query_selector(".bui-price-display__value")
        text = await el.inner_text()
        cleaned = ''.join(ch for ch in text if (ch.isdigit() or ch in '.,'))
        cleaned = cleaned.replace(',', '.')
        price = float(cleaned)
        return price
    except Exception as e:
        print("Error extracting price:", e)
        return None

async def scrape_and_store():
    hotels = load_hotels()
    conn = psycopg2.connect(DB_URL)
    cur = conn.cursor()
    scraped_at = datetime.utcnow()
    rows = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=['--no-sandbox'])
        page = await browser.new_page()
        for h in hotels:
            print('Scraping', h['name'])
            price = await fetch_price(page, h['booking_url'])
            if price is None:
                continue
            rows.append((
                scraped_at, h['id'], h['name'],
                h['checkin_date'], h['checkout_date'],
                price, h.get('currency','EUR'),
                None, 'booking', None
            ))
        await browser.close()
    if rows:
        execute_values(cur,
            """INSERT INTO prices (scraped_at, hotel_id, hotel_name, checkin_date, checkout_date, price, currency, source_url, source, rate_key)
               VALUES %s""", rows)
        conn.commit()
    cur.close()
    conn.close()

if __name__ == '__main__':
    asyncio.run(scrape_and_store())
