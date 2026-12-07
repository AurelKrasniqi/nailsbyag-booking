package no.aurel.backend.about.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

// Where the photo is centred when cropped, one point per screen type
public record AboutFocusRequest(
        @NotNull @Valid FocusPoint desktop,
        @NotNull @Valid FocusPoint mobile
) {
}
