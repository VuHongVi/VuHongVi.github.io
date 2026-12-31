-- Shops in order of gain, with the running share of the total
WITH gains AS (
  SELECT s.shop,
         g.weekly_gain,
         SUM(g.weekly_gain) OVER (ORDER BY g.weekly_gain DESC) AS running,
         SUM(g.weekly_gain) OVER ()                            AS total
  FROM plan_gain g
  JOIN shops s USING (shop_id)
  WHERE g.strategy = 'brand_plan'
    AND g.cap_pct = 20
)
SELECT shop,
       ROUND(weekly_gain)                AS weekly_gain_usd,
       ROUND(100.0 * running / total, 1) AS running_share_pct
FROM gains
WHERE running - weekly_gain < 0.8 * total  -- stop at the shop that crosses 80%
ORDER BY weekly_gain DESC;
