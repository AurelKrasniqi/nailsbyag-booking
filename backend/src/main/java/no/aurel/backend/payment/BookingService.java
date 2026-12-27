package no.aurel.backend.payment;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;
import no.aurel.backend.appointment.AppointmentService;
import no.aurel.backend.appointment.PaymentMethod;
import no.aurel.backend.appointment.dto.AppointmentRequest;
import no.aurel.backend.appointment.dto.AppointmentResponse;
import no.aurel.backend.appointment.dto.BookingResult;

// Orchestrates the steps of a booking that involve both the database and the payment provider.
// Each database step commits on its own before we talk to the provider.
@Service
@RequiredArgsConstructor
public class BookingService {

    private final AppointmentService appointmentService;
    private final PaymentService paymentService;

    public BookingResult book(AppointmentRequest request) {
        // Every booking is paid online. Refuse before anything is saved when online payment is switched off.
        if (!paymentService.onlinePaymentEnabled()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Nettbetaling er ikke tilgjengelig akkurat nå. Prøv igjen senere.");
        }

        // 1. Hold the time (or confirm it straight away when a code covered the whole price)
        AppointmentResponse appointment = appointmentService.create(request);
        if (appointment.paymentMethod() != PaymentMethod.VIPPS) {
            return new BookingResult(appointment, null);
        }

        // 2. Online payment: ask Vipps for a payment page. If that fails, release the time again straight away.
        try {
            return new BookingResult(appointment, paymentService.start(appointment));
        } catch (PaymentGatewayException e) {
            appointmentService.markPaymentFailed(appointment.publicToken());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Kunne ikke starte betalingen med Vipps. Prøv igjen om litt.", e);
        }
    }

    public AppointmentResponse checkPayment(String token) {
        try {
            return paymentService.check(token);
        } catch (PaymentGatewayException e) {
            throw PaymentService.badGateway(e);
        }
    }

    // A booking that was paid online gets what is left of the money back first (it may already be partly
    // refunded); only if that works is it cancelled
    public AppointmentResponse cancel(Long id) {
        AppointmentResponse appointment = appointmentService.findById(id);
        boolean refund = RefundRules.canRefund(appointment);
        if (refund) {
            sendRefund(appointment, RefundRules.refundableNok(appointment));
        }
        return appointmentService.cancel(id, refund);
    }

    // Refunds part of (or all of) the money without cancelling anything. Works for past bookings too:
    // a customer who did not show up, or who complains afterwards. The provider is asked first; only if that
    // works do we record it, so the database never claims money was sent that was not.
    public AppointmentResponse refund(Long id, int amountNok) {
        AppointmentResponse appointment = appointmentService.findById(id);
        RefundRules.validate(appointment, amountNok);
        sendRefund(appointment, amountNok);
        return appointmentService.recordRefund(id, amountNok);
    }

    private void sendRefund(AppointmentResponse appointment, int amountNok) {
        try {
            paymentService.refund(appointment, amountNok);
        } catch (PaymentGatewayException e) {
            throw PaymentService.badGateway(e);
        }
    }
}
