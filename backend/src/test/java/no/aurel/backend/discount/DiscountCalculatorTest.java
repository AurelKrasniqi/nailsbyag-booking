package no.aurel.backend.discount;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class DiscountCalculatorTest {

    @Test
    void tenPercentOfRoundPrice() {
        assertEquals(75, DiscountCalculator.discountNok(750, 10));
    }

    @Test
    void halfKroneRoundsUp() {
        // 455 * 10 % = 45,5 -> 46
        assertEquals(46, DiscountCalculator.discountNok(455, 10));
    }

    @Test
    void lessThanHalfKroneRoundsDown() {
        // 1 kr * 10 % = 0,1 -> 0
        assertEquals(0, DiscountCalculator.discountNok(1, 10));
    }

    @Test
    void hundredPercentTakesOffTheWholePrice() {
        assertEquals(1150, DiscountCalculator.discountNok(1150, 100));
    }

    @Test
    void discountNeverExceedsThePrice() {
        for (int price : new int[] {1, 99, 750, 3500}) {
            for (int percent = 1; percent <= 100; percent++) {
                int d = DiscountCalculator.discountNok(price, percent);
                assertEquals(true, d >= 0 && d <= price, price + " kr at " + percent + " %");
            }
        }
    }
}
