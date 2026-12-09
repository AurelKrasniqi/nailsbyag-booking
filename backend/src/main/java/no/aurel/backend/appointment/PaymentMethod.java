package no.aurel.backend.appointment;

public enum PaymentMethod {
    AT_SALON,
    VIPPS,
    // A discount code covered the whole price: nothing to pay, so no payment is made
    FREE
}
