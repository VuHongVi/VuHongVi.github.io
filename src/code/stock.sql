same_quantity as (

    select
        credit.line_id as credit_line_id,
        sale.line_id as sale_line_id,
        sale.invoiced_at as sold_at
    from credit
    asof inner join sale
        on credit.customer_id = sale.customer_id
        and credit.product_code = sale.product_code
        and -credit.quantity = sale.quantity
        and credit.invoiced_at >= sale.invoiced_at

),
