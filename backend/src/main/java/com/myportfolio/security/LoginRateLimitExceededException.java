package com.myportfolio.security;

import org.springframework.security.core.AuthenticationException;

public class LoginRateLimitExceededException extends AuthenticationException {

    public LoginRateLimitExceededException() {
        super("Too many failed login attempts. Please try again later.");
    }
}