-- Same shops in both months, so a shop that joins or leaves is not growth.
-- The first and last month of a shop may be incomplete, so both are left out.
WITH months AS (
  SELECT month,
         net_sales,
         LAG(net_sales) OVER w AS sales_before,
         LAG(month)     OVER w AS month_before,
         ROW_NUMBER()   OVER w AS nth,
         LEAD(month)    OVER w AS month_after
  FROM monthly
  WINDOW w AS (PARTITION BY shop_id ORDER BY month)
)
SELECT month,
       COUNT(*)              AS shops,
       ROUND(SUM(net_sales)) AS net_sales_usd,
       ROUND(100.0 * SUM(net_sales) / SUM(sales_before) - 100, 1) AS change_pct
FROM months
WHERE nth > 2
  AND month_after IS NOT NULL
  AND month_before = strftime('%Y-%m', month || '-01', '-1 month')
GROUP BY month
HAVING COUNT(*) >= 60
ORDER BY month;
