package no.aurel.backend.payment;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import no.aurel.backend.appointment.AppointmentStatus;
import no.aurel.backend.appointment.PaymentMethod;
import no.aurel.backend.appointment.PaymentStatus;
import no.aurel.backend.appointment.dto.AppointmentResponse;

// The rules for sending money back, as pure functions: no Spring beans, no database, easy to unit test.
public final class RefundRules {

    private RefundRules() {
    }

    // Kroner that can still be refunded: what was paid minus what has already been sent back
    public static int refundableNok(AppointmentResponse appointment) {
        return appointment.totalPriceNok() - appointment.refundedNok();
    }

    // Money can only be sent back for a booking that was really paid online and has not been fully refunded
    public static boolean canRefund(AppointmentResponse appointment) {
        boolean paidOnline = appointment.paymentMethod() == PaymentMethod.VIPPS
                && (appointment.paymentStatus() == PaymentStatus.PAID
                        || appointment.paymentStatus() == PaymentStatus.PARTIALLY_REFUNDED);
        boolean confirmed = appointment.status() == AppointmentStatus.BOOKED
                || appointment.status() == AppointmentStatus.COMPLETED;
        return paidOnline && confirmed && refundableNok(appointment) > 0;
    }

    // Throws a 400/409 with a message for the admin when this refund is not allowed
    public static void validate(AppointmentResponse appointment, int amountNok) {
        if (!canRefund(appointment)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Denne timen kan ikke refunderes (ikke betalt med Vipps, avbestilt eller allerede refundert).");
        }
        if (amountNok < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Beløpet må være minst 1 kr.");
        }
        if (amountNok > refundableNok(appointment)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Du kan høyst refundere " + refundableNok(appointment) + " kr (resten er allerede refundert).");
        }
    }
}
