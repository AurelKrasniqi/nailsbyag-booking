package no.aurel.backend.payment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import no.aurel.backend.appointment.AppointmentStatus;
import no.aurel.backend.appointment.PaymentMethod;
import no.aurel.backend.appointment.PaymentStatus;
import no.aurel.backend.appointment.dto.AppointmentResponse;

class RefundRulesTest {

    // A 700 kr booking in the past
    private static AppointmentResponse booking(
            PaymentMethod method, PaymentStatus payment, AppointmentStatus status, int refundedNok) {
        return new AppointmentResponse(1L, 1L, "Kari", "40012345", 2L, "Agneta", List.of(10L), List.of("Pedikyr"),
                List.of(), 700, LocalDateTime.of(2026, 1, 5, 10, 0), LocalDateTime.of(2026, 1, 5, 11, 0), null,
                "token", method, payment, status, null, 0, refundedNok);
    }

    private static AppointmentResponse paid(int refundedNok) {
        return booking(PaymentMethod.VIPPS, refundedNok > 0 ? PaymentStatus.PARTIALLY_REFUNDED : PaymentStatus.PAID,
                AppointmentStatus.BOOKED, refundedNok);
    }

    @Test
    void refundableIsWhatIsLeftAfterEarlierRefunds() {
        assertThat(RefundRules.refundableNok(paid(0))).isEqualTo(700);
        assertThat(RefundRules.refundableNok(paid(350))).isEqualTo(350);
    }

    @Test
    void aPartialRefundWithinWhatIsLeftIsAllowed() {
        assertThatCode(() -> RefundRules.validate(paid(0), 350)).doesNotThrowAnyException();
        assertThatCode(() -> RefundRules.validate(paid(350), 350)).doesNotThrowAnyException();
    }

    @Test
    void refundingMoreThanIsLeftIsRefused() {
        assertThatThrownBy(() -> RefundRules.validate(paid(350), 351))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("350");
    }

    @Test
    void zeroOrNegativeAmountsAreRefused() {
        assertThatThrownBy(() -> RefundRules.validate(paid(0), 0)).isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(() -> RefundRules.validate(paid(0), -5)).isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void nothingCanBeRefundedWhenAlreadyFullyRefunded() {
        AppointmentResponse done = booking(PaymentMethod.VIPPS, PaymentStatus.REFUNDED, AppointmentStatus.BOOKED, 700);
        assertThat(RefundRules.canRefund(done)).isFalse();
    }

    @Test
    void onlyOnlinePaidAndConfirmedBookingsCanBeRefunded() {
        assertThat(RefundRules.canRefund(booking(
                PaymentMethod.FREE, PaymentStatus.PAID, AppointmentStatus.BOOKED, 0))).isFalse();
        assertThat(RefundRules.canRefund(booking(
                PaymentMethod.VIPPS, PaymentStatus.PENDING, AppointmentStatus.PENDING_PAYMENT, 0))).isFalse();
        assertThat(RefundRules.canRefund(booking(
                PaymentMethod.VIPPS, PaymentStatus.FAILED, AppointmentStatus.CANCELLED, 0))).isFalse();
    }

    @Test
    void aPastBookingCanBeRefunded() {
        assertThat(RefundRules.canRefund(booking(
                PaymentMethod.VIPPS, PaymentStatus.PAID, AppointmentStatus.COMPLETED, 0))).isTrue();
    }
}
