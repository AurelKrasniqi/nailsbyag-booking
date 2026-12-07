package no.aurel.backend.about.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

// A spot in the photo as percentages: x 0 = left edge, 100 = right edge; y 0 = top, 100 = bottom
public record FocusPoint(
        @Min(0) @Max(100) int x,
        @Min(0) @Max(100) int y
) {
}
