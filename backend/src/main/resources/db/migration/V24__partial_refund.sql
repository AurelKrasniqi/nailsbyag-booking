-- How many kroner have been sent back to the customer so far (0 = nothing). A booking can be refunded in
-- several steps, so the total can no longer be read from payment_status alone.
-- payment_status gets a new value PARTIALLY_REFUNDED (a text column, so no schema change is needed for that).
ALTER TABLE appointment ADD COLUMN refunded_nok INTEGER NOT NULL DEFAULT 0;

-- Bookings refunded before this migration were always refunded in full
UPDATE appointment SET refunded_nok = total_price_nok WHERE payment_status = 'REFUNDED';

ALTER TABLE appointment ADD CONSTRAINT appointment_refunded_within_total
    CHECK (refunded_nok >= 0 AND refunded_nok <= total_price_nok);
