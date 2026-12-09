package no.aurel.backend.discount;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "discount_code")
@Getter
@Setter
@NoArgsConstructor
public class DiscountCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Always stored in upper case (see DiscountCodeService.normalize)
    @Column(nullable = false, unique = true, length = 30)
    private String code;

    // 1-100 percent off the total price
    @Column(nullable = false)
    private int percent;

    @Column(nullable = false)
    private boolean active = true;
}
