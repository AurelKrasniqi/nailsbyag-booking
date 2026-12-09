package no.aurel.backend.discount.dto;

import no.aurel.backend.discount.DiscountCode;

public record DiscountCodeResponse(Long id, String code, int percent, boolean active) {

    public static DiscountCodeResponse from(DiscountCode c) {
        return new DiscountCodeResponse(c.getId(), c.getCode(), c.getPercent(), c.isActive());
    }
}
