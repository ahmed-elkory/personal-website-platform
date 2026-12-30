package com.myportfolio.profile;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import com.myportfolio.shared.BaseEntity;

@Entity
@Table(
        name = "profiles",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_profiles_singleton_id",
                        columnNames = "singleton_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Profile extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "singleton_id", nullable = false)
    private Byte singletonId = 1;

    @Column(name = "full_name_en", nullable = false, length = 150)
    private String fullNameEn;

    @Column(name = "full_name_ar", length = 150)
    private String fullNameAr;

    @Column(name = "eyebrow_en", length = 200)
    private String eyebrowEn;

    @Column(name = "eyebrow_ar", length = 200)
    private String eyebrowAr;

    @Column(name = "headline_en", nullable = false, length = 255)
    private String headlineEn;

    @Column(name = "headline_ar", length = 255)
    private String headlineAr;

    @Column(name = "bio_en", length = 300)
    private String bioEn;

    @Column(name = "bio_ar", length = 300)
    private String bioAr;

    @Column(name = "editorial_headline_en", length = 255)
    private String editorialHeadlineEn;

    @Column(name = "editorial_headline_ar", length = 255)
    private String editorialHeadlineAr;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "philosophy_en", columnDefinition = "TEXT")
    private String philosophyEn;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "philosophy_ar", columnDefinition = "TEXT")
    private String philosophyAr;

    @Column(name = "primary_cta_label_en", length = 100)
    private String primaryCtaLabelEn;

    @Column(name = "primary_cta_label_ar", length = 100)
    private String primaryCtaLabelAr;

    @Column(name = "primary_cta_target", length = 500)
    private String primaryCtaTarget;

    @Column(name = "resume_label_en", length = 100)
    private String resumeLabelEn;

    @Column(name = "resume_label_ar", length = 100)
    private String resumeLabelAr;

    @Column(name = "resume_file_path", length = 500)
    private String resumeFilePath;

    @Column(name = "profile_image_path", length = 500)
    private String profileImagePath;
}