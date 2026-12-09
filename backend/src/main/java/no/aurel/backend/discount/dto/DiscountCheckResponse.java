package no.aurel.backend.discount.dto;

// The only thing the public learns about a code: that it works, and how many percent it takes off
public record DiscountCheckResponse(String code, int percent) {
}
