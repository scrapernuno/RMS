-- SQL snippets to create Metabase Questions.
-- 1) Ranking diário (parâmetros from_date / to_date)
/*
Parameters in Metabase: {{from_date}} and {{to_date}} (type: Date)
*/
SELECT checkin_date, hotel_name, MIN(price) AS min_price, AVG(price) AS avg_price
FROM prices
WHERE checkin_date BETWEEN {{from_date}} AND {{to_date}}
GROUP BY checkin_date, hotel_name
ORDER BY checkin_date, min_price;

-- 2) Dias em que a Quinta está mais cara que concorrência (média)
WITH daily AS (
  SELECT hotel_id, hotel_name, checkin_date, AVG(price) AS avg_price
  FROM prices
  WHERE checkin_date BETWEEN {{from_date}} AND {{to_date}}
  GROUP BY hotel_id, hotel_name, checkin_date
),
quinta AS (
  SELECT checkin_date, avg_price AS quinta_price
  FROM daily d JOIN hotels h ON d.hotel_id = h.hotel_id WHERE h.is_quinta = TRUE
),
compet AS (
  SELECT checkin_date, AVG(avg_price) AS comp_avg
  FROM daily d JOIN hotels h ON d.hotel_id = h.hotel_id WHERE h.is_quinta = FALSE
  GROUP BY checkin_date
)
SELECT q.checkin_date, q.quinta_price, c.comp_avg,
       q.quinta_price - c.comp_avg AS diff, ROUND((q.quinta_price / c.comp_avg -1)*100,2) AS pct_diff
FROM quinta q JOIN compet c USING(checkin_date)
WHERE q.quinta_price > c.comp_avg
ORDER BY pct_diff DESC;

-- 3) Comparar com menor concorrente
WITH daily AS (
  SELECT hotel_id, hotel_name, checkin_date, AVG(price) AS avg_price
  FROM prices
  WHERE checkin_date BETWEEN {{from_date}} AND {{to_date}}
  GROUP BY hotel_id, hotel_name, checkin_date
)
SELECT q.checkin_date, q.quinta_price, m.min_comp_price, q.quinta_price - m.min_comp_price AS diff,
       ROUND((q.quinta_price / m.min_comp_price -1)*100,2) AS pct_diff
FROM (
  SELECT checkin_date, avg_price AS quinta_price
  FROM daily d JOIN hotels h ON d.hotel_id = h.hotel_id WHERE h.is_quinta = TRUE
) q
JOIN (
  SELECT checkin_date, MIN(avg_price) AS min_comp_price
  FROM daily d JOIN hotels h ON d.hotel_id = h.hotel_id WHERE h.is_quinta = FALSE
  GROUP BY checkin_date
) m USING(checkin_date)
WHERE q.quinta_price > m.min_comp_price
ORDER BY pct_diff DESC;
