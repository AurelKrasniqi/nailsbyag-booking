package no.aurel.backend.discount;

// Pure calculation, no Spring and no database: easy to unit test.
public final class DiscountCalculator {

    private DiscountCalculator() {
    }

    /**
     * How many whole kroner a percentage takes off a price, rounded to the nearest krone (half up).
     * Integer arithmetic only: money is never a double. 750 kr at 10 % = 75 kr, 455 kr at 10 % = 45,5 -> 46 kr.
     * At 100 % it is exactly the price, so the total becomes 0.
     */
    public static int discountNok(int priceNok, int percent) {
        return (priceNok * percent + 50) / 100;
    }
}
