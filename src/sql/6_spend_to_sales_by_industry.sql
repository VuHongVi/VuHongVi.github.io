SELECT s.vertical,
       COUNT(*) AS shops,
       ROUND(100.0 * SUM(b.weekly_spend)
             / SUM(b.weekly_net_sales), 1) AS ad_spend_pct_of_sales
FROM baseline b
JOIN shops s USING (shop_id)
GROUP BY s.vertical
ORDER BY ad_spend_pct_of_sales DESC;
