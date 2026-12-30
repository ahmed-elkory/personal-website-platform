package com.myportfolio.contact;

import com.myportfolio.contact.dto.PublicContactResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/contact")
public class PublicContactController {

    private final ContactService contactService;

    public PublicContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @GetMapping
    public PublicContactResponse getPublicContact() {

        Contact contact = contactService.getContact();

        return new PublicContactResponse(
                contact.getEmail(),
                contact.getLocation(),
                contact.getGithubUrl(),
                contact.getLinkedinUrl(),
                contact.getXUrl(),
                contact.getFormHeadlineEn(),
                contact.getFormHeadlineAr(),
                contact.getFormHeadlineAccentEn(),
                contact.getFormHeadlineAccentAr(),
                contact.getFormDescriptionEn(),
                contact.getFormDescriptionAr()
        );
    }
}