package com.myportfolio.message;

import com.myportfolio.message.dto.MessageSubmissionRequest;
import com.myportfolio.message.dto.MessageSubmissionResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/public/messages")
public class PublicMessageController {

    private final ContactMessageService contactMessageService;
    private final ContactMessageRateLimiter rateLimiter;

    public PublicMessageController(
            ContactMessageService contactMessageService,
            ContactMessageRateLimiter rateLimiter
    ) {
        this.contactMessageService = contactMessageService;
        this.rateLimiter = rateLimiter;
    }

    @PostMapping
    public ResponseEntity<MessageSubmissionResponse> submitMessage(
            @Valid @RequestBody MessageSubmissionRequest request,
            HttpServletRequest httpRequest
    ) {
        rateLimiter.checkLimit(httpRequest.getRemoteAddr());

        contactMessageService.submitMessage(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new MessageSubmissionResponse(
                        "Your message has been submitted successfully."

                ));
    }
}