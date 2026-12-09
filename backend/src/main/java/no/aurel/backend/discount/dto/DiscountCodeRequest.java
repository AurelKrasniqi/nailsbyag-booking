package no.aurel.backend.discount.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

// What the owner sends to create a code. Letters and digits only, so it is easy to type and to say out loud.
public record DiscountCodeRequest(
        @NotBlank @Pattern(regexp = "^[A-Za-z0-9]{3,30}$", message = "Koden må være 3-30 bokstaver eller tall") String code,
        @Min(1) @Max(100) int percent
) {
}
