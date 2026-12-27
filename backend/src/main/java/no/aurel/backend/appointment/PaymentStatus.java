package no.aurel.backend.appointment;

public enum PaymentStatus {
    UNPAID,
    PENDING,
    PAID,
    FAILED,
    // Part of the money has been sent back (see Appointment.refundedNok)
    PARTIALLY_REFUNDED,
    REFUNDED
}
