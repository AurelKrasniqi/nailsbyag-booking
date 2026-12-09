package no.aurel.backend.discount;

import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;
import no.aurel.backend.discount.dto.DiscountCodeRequest;
import no.aurel.backend.discount.dto.DiscountCodeResponse;

@Service
@RequiredArgsConstructor
public class DiscountCodeService {

    private final DiscountCodeRepository repository;

    @Transactional(readOnly = true)
    public List<DiscountCodeResponse> findAll() {
        return repository.findAll().stream().map(DiscountCodeResponse::from).toList();
    }

    @Transactional
    public DiscountCodeResponse create(DiscountCodeRequest request) {
        String code = normalize(request.code());
        if (repository.existsByCode(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Rabattkoden finnes allerede.");
        }
        DiscountCode entity = new DiscountCode();
        entity.setCode(code);
        entity.setPercent(request.percent());
        return DiscountCodeResponse.from(repository.save(entity));
    }

    @Transactional
    public DiscountCodeResponse setActive(Long id, boolean active) {
        DiscountCode entity = find(id);
        entity.setActive(active);
        return DiscountCodeResponse.from(entity);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(find(id));
    }

    // "beauty10 " and "BEAUTY10" are the same code
    static String normalize(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    private DiscountCode find(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rabattkoden finnes ikke."));
    }
}
