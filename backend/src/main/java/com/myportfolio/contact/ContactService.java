package com.myportfolio.contact;

import com.myportfolio.contact.dto.ContactUpdateRequest;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.URISyntaxException;

@Service
@RequiredArgsConstructor
public class ContactService {

    private static final Byte SINGLETON_ID = 1;

    private final ContactRepository contactRepository;

    @Transactional(readOnly = true)
    public Contact getContact() {
        return findContact();
    }

    @Transactional
    public Contact updateContact(ContactUpdateRequest request) {

        Contact contact = findContact();

        contact.updateDetails(
                request.email().trim(),
                request.location(),
                normalizeOptionalUrl(request.githubUrl()),
                normalizeOptionalUrl(request.linkedinUrl()),
                normalizeOptionalUrl(request.xUrl()),
                request.formHeadlineEn(),
                request.formHeadlineAr(),
                request.formHeadlineAccentEn(),
                request.formHeadlineAccentAr(),
                request.formDescriptionEn(),
                request.formDescriptionAr()
        );

        return contact;
    }

    private Contact findContact() {
        return contactRepository.findBySingletonId(SINGLETON_ID)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Contact configuration not found."
                        )
                );
    }

    private String normalizeOptionalUrl(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        String normalized = value.trim();

        try {
            URI uri = new URI(normalized);
            String scheme = uri.getScheme();

            if (!uri.isAbsolute()
                    || uri.getHost() == null
                    || scheme == null
                    || !(scheme.equalsIgnoreCase("http")
                    || scheme.equalsIgnoreCase("https"))) {

                throw new IllegalArgumentException(
                        "URL must be an absolute HTTP or HTTPS URL."
                );
            }

            return normalized;

        } catch (URISyntaxException exception) {
            throw new IllegalArgumentException(
                    "Invalid URL format.",
                    exception
            );
        }
    }
}