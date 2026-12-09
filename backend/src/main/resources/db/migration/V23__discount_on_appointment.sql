-- The discount applied to a booking. total_price_nok already has the discount taken off (it is what the customer pays,
-- what is sent to Vipps and what the books use), so these two columns only record what was given:
--   discount_code: the code that was used (copied as text, so deleting the code later does not change old bookings)
--   discount_nok:  how many kroner it took off (original price = total_price_nok + discount_nok)
-- payment_method gets a third value, FREE: a 100 % code leaves nothing to pay, so no Vipps payment is made.
ALTER TABLE appointment
    ADD COLUMN discount_code VARCHAR(30),
    ADD COLUMN discount_nok INT NOT NULL DEFAULT 0;
