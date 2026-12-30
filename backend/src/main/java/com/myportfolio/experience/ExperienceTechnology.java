package com.myportfolio.experience;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.myportfolio.shared.BaseEntity;

@Entity
@Table(
        name = "experience_technologies",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"experience_id", "technology"}
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ExperienceTechnology extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Setter
    @Column(nullable = false, length = 100)
    private String technology;

    @Setter
    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "experience_id", nullable = false)
    private Experience experience;


    public ExperienceTechnology(String technology, Integer displayOrder) {
        this.technology = technology;
        this.displayOrder = displayOrder;
    }

    void setExperience(Experience experience) {
        this.experience = experience;
    }
}