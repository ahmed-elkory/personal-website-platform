package com.myportfolio.security;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationConverter;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.core.JacksonException;

import java.io.IOException;

@Component
public class JsonLoginAuthenticationConverter implements AuthenticationConverter {

    private final ObjectMapper objectMapper;

    public JsonLoginAuthenticationConverter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public Authentication convert(HttpServletRequest request) {

        LoginRequest loginRequest;

        try {
            loginRequest = objectMapper.readValue(
                    request.getInputStream(),
                    LoginRequest.class
            );
        } catch (IOException | JacksonException exception) {
            throw new BadCredentialsException(
                    "Invalid email or password.",
                    exception
            );
        }

        if (loginRequest == null
                || loginRequest.email() == null
                || loginRequest.email().isBlank()
                || loginRequest.password() == null
                || loginRequest.password().isEmpty()) {

            throw new BadCredentialsException("Invalid email or password.");
        }

        return UsernamePasswordAuthenticationToken.unauthenticated(
                loginRequest.email(),
                loginRequest.password()
        );
    }

    private record LoginRequest(
            String email,
            String password
    ) {
    }
}
