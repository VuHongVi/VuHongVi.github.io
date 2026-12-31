SELECT c.channel_name,
       ROUND(SUM(CASE WHEN p.change < 0 THEN p.change ELSE 0 END)) AS taken_usd,
       ROUND(SUM(CASE WHEN p.change > 0 THEN p.change ELSE 0 END)) AS added_usd,
       ROUND(SUM(p.change)) AS net_change_usd
FROM plan p
JOIN channels c USING (channel)
WHERE p.cap_pct = 20
GROUP BY c.channel_name
ORDER BY net_change_usd DESC;
