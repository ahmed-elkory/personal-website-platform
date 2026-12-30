package com.myportfolio.contact;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import com.myportfolio.shared.BaseEntity;

@Entity
@Table(
        name = "contacts",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_contacts_singleton_id",
                        columnNames = "singleton_id"
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Contact extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "singleton_id", nullable = false)
    private Byte singletonId = 1;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(length = 200)
    private String location;

    @Column(name = "github_url", length = 2048)
    private String githubUrl;

    @Column(name = "linkedin_url", length = 2048)
    private String linkedinUrl;

    @Column(name = "x_url", length = 2048)
    private String xUrl;

    @Column(name = "form_headline_en", length = 200)
    private String formHeadlineEn;

    @Column(name = "form_headline_ar", length = 200)
    private String formHeadlineAr;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "form_description_en", columnDefinition = "TEXT")
    private String formDescriptionEn;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "form_description_ar", columnDefinition = "TEXT")
    private String formDescriptionAr;


    @Column(name = "form_headline_accent_en", length = 200)
    private String formHeadlineAccentEn;

    @Column(name = "form_headline_accent_ar", length = 200)
    private String formHeadlineAccentAr;


    public void updateDetails(
            String email,
            String location,
            String githubUrl,
            String linkedinUrl,
            String xUrl,
            String formHeadlineEn,
            String formHeadlineAr,
            String formHeadlineAccentEn,
            String formHeadlineAccentAr,
            String formDescriptionEn,
            String formDescriptionAr
    ) {
        this.email = email;
        this.location = location;
        this.githubUrl = githubUrl;
        this.linkedinUrl = linkedinUrl;
        this.xUrl = xUrl;
        this.formHeadlineEn = formHeadlineEn;
        this.formHeadlineAr = formHeadlineAr;
        this.formHeadlineAccentEn = formHeadlineAccentEn;
        this.formHeadlineAccentAr = formHeadlineAccentAr;
        this.formDescriptionEn = formDescriptionEn;
        this.formDescriptionAr = formDescriptionAr;
    }
}