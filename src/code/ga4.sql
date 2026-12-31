-- the first time each step happens in a session
MIN(IF(event_name = 'view_item',      event_timestamp, NULL)) AS t_view_item,
MIN(IF(event_name = 'add_to_cart',    event_timestamp, NULL)) AS t_add_to_cart,
MIN(IF(event_name = 'begin_checkout', event_timestamp, NULL)) AS t_begin_checkout,
-- …

-- ordered funnel flags
a.t_view_item IS NOT NULL AS f_view_item,
a.t_view_item IS NOT NULL AND a.t_add_to_cart > a.t_view_item AS f_add_to_cart,
a.t_view_item IS NOT NULL AND a.t_add_to_cart > a.t_view_item
  AND a.t_begin_checkout > a.t_add_to_cart AS f_begin_checkout,
