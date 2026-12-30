package com.myportfolio.contact;

import com.myportfolio.contact.dto.AdminContactResponse;
import com.myportfolio.contact.dto.ContactUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/contact")
public class AdminContactController {

    private final ContactService contactService;

    public AdminContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @GetMapping
    public AdminContactResponse getContact() {
        return toResponse(contactService.getContact());
    }

    @PutMapping
    public AdminContactResponse updateContact(
            @Valid @RequestBody ContactUpdateRequest request
    ) {
        return toResponse(contactService.updateContact(request));
    }

    private AdminContactResponse toResponse(Contact contact) {
        return new AdminContactResponse(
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