-- Each channel moves by at most 20%
SELECT strategy,
       ROUND(SUM(weekly_gain)) AS weekly_gain_usd,
       SUM(weekly_gain < 0)    AS shops_selling_less,
       SUM(weekly_gain <> 0)   AS shops_changed
FROM plan_gain
WHERE cap_pct = 20
GROUP BY strategy
ORDER BY weekly_gain_usd DESC;
