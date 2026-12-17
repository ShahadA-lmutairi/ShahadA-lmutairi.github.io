-- SAP purchase orders from related parties that are not fully released.
-- Z_RELATED_PARTY is a list GRC would keep; the other tables are standard SAP.
-- Amounts assume the orders are in SAR.
SELECT h.EBELN        AS purchase_order,
       v.NAME1        AS vendor,
       h.AEDAT        AS created_on,
       SUM(i.NETWR)   AS amount
FROM   EKKO h
JOIN   EKPO i             ON i.MANDT = h.MANDT AND i.EBELN = h.EBELN
JOIN   LFA1 v             ON v.MANDT = h.MANDT AND v.LIFNR = h.LIFNR
JOIN   Z_RELATED_PARTY r  ON r.LIFNR = h.LIFNR
WHERE  i.LOEKZ = ''          -- line not deleted
AND    h.FRGRL = 'X'         -- release not complete
GROUP  BY h.EBELN, v.NAME1, h.AEDAT
ORDER  BY amount DESC;
