package no.aurel.backend.discount;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import no.aurel.backend.discount.dto.DiscountCheckResponse;
import no.aurel.backend.discount.dto.DiscountCodeRequest;
import no.aurel.backend.discount.dto.DiscountCodeResponse;

// Admin only, except /check: /api/** is closed to everyone but the owner unless SecurityConfig lists it as public
@RestController
@RequestMapping("/api/discount-codes")
@RequiredArgsConstructor
public class DiscountCodeController {

    private final DiscountCodeService service;

    // Public (listed in SecurityConfig): the booking page checks a typed code. Only this one path is open,
    // the list of all codes below stays admin only.
    @GetMapping("/check")
    public DiscountCheckResponse check(@RequestParam String code) {
        return service.check(code);
    }

    @GetMapping
    public List<DiscountCodeResponse> findAll() {
        return service.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DiscountCodeResponse create(@Valid @RequestBody DiscountCodeRequest request) {
        return service.create(request);
    }

    @PatchMapping("/{id}")
    public DiscountCodeResponse setActive(@PathVariable Long id, @RequestParam boolean active) {
        return service.setActive(id, active);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
