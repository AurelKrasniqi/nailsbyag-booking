package no.aurel.backend.appointment.dto;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import no.aurel.backend.addon.dto.AddOnSelection;
import no.aurel.backend.customer.dto.CustomerRequest;

// Public booking request: the customer has no account, so their details come with the booking.
// There is no payment method: every booking is paid online with Vipps (the server decides, see AppointmentService).
// addOns (extras like glitter or charms) and discountCode are optional.
public record AppointmentRequest(
        @NotNull Long employeeId,
        @NotEmpty List<@NotNull Long> serviceIds,
        @NotNull LocalDateTime startTime,
        @NotNull @Valid CustomerRequest customer,
        @Size(max = 500) String comment,
        List<@NotNull @Valid AddOnSelection> addOns,
        @Size(max = 30) String discountCode
) {
}
