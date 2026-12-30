package com.myportfolio.experience;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.util.ArrayList;
import java.util.List;
import com.myportfolio.shared.BaseEntity;

@Entity
@Table(name = "experiences")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Experience extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title_en", nullable = false, length = 200)
    private String titleEn;

    @Column(name = "title_ar", length = 200)
    private String titleAr;

    @Column(name = "company_en", nullable = false, length = 200)
    private String companyEn;

    @Column(name = "company_ar", length = 200)
    private String companyAr;

    @Column(name = "company_url", length = 2048)
    private String companyUrl;

    @Column(name = "start_date", nullable = false, length = 100)
    private String startDate;

    @Column(name = "end_date", length = 100)
    private String endDate;

    @Column(name = "is_current", nullable = false)
    private boolean current;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "achievements_en", columnDefinition = "TEXT")
    private String achievementsEn;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "achievements_ar", columnDefinition = "TEXT")
    private String achievementsAr;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;


    @OneToMany(
            mappedBy = "experience",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<ExperienceTechnology> technologies = new ArrayList<>();


    public void addTechnology(ExperienceTechnology technology) {
        if (technology == null) {
            throw new IllegalArgumentException(
                    "Technology cannot be null"
            );
        }

        if (!technologies.contains(technology)) {
            technologies.add(technology);
            technology.setExperience(this);
        }
    }

    public void removeTechnology(ExperienceTechnology technology) {
        if (technologies.remove(technology)) {
            technology.setExperience(null);
        }
    }

    public Experience(
            String titleEn,
            String titleAr,
            String companyEn,
            String companyAr,
            String companyUrl,
            String startDate,
            String endDate,
            boolean current,
            String achievementsEn,
            String achievementsAr,
            Integer displayOrder
    ) {
        updateDetails(
                titleEn,
                titleAr,
                companyEn,
                companyAr,
                companyUrl,
                startDate,
                endDate,
                current,
                achievementsEn,
                achievementsAr,
                displayOrder
        );
    }

    public void updateDetails(
            String titleEn,
            String titleAr,
            String companyEn,
            String companyAr,
            String companyUrl,
            String startDate,
            String endDate,
            boolean current,
            String achievementsEn,
            String achievementsAr,
            Integer displayOrder
    ) {
        this.titleEn = titleEn;
        this.titleAr = titleAr;
        this.companyEn = companyEn;
        this.companyAr = companyAr;
        this.companyUrl = companyUrl;
        this.startDate = startDate;
        this.endDate = endDate;
        this.current = current;
        this.achievementsEn = achievementsEn;
        this.achievementsAr = achievementsAr;
        this.displayOrder = displayOrder;
    }

}