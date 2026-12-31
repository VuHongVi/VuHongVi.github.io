SELECT c.channel_name,
       ROUND(SUM(r.weekly_spend)) AS weekly_spend_usd,
       ROUND(100.0 * SUM(r.weekly_spend)
             / SUM(SUM(r.weekly_spend)) OVER (), 1) AS share_pct
FROM response r
JOIN channels c USING (channel)
GROUP BY c.channel_name
ORDER BY weekly_spend_usd DESC;
