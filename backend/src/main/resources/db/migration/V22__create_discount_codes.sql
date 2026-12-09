-- Discount codes the owner hands out to customers (e.g. BEAUTY10 = 10 % off the whole booking).
--   code:    stored in upper case, so "beauty10" and "BEAUTY10" are the same code (UNIQUE enforces it)
--   percent: 1-100. 100 means the booking is free.
--   active:  the owner can switch a code off without deleting it
CREATE TABLE discount_code (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    percent INT NOT NULL CHECK (percent BETWEEN 1 AND 100),
    active BOOLEAN NOT NULL DEFAULT TRUE
);
