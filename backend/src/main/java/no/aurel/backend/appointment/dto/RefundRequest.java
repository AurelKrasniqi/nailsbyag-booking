package no.aurel.backend.appointment.dto;

import jakarta.validation.constraints.Min;

// How many whole kroner to send back to the customer (money is always whole kroner, never a decimal)
public record RefundRequest(@Min(1) int amountNok) {
}
