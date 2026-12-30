package com.myportfolio.security;

import com.myportfolio.common.exception.ApiSecurityErrorWriter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.web.authentication.AbstractAuthenticationProcessingFilter;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;

import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;


import org.springframework.security.web.csrf.CsrfTokenRepository;

import java.util.List;

public class JsonLoginAuthenticationFilter
        extends AbstractAuthenticationProcessingFilter {

    private final ApiSecurityErrorWriter errorWriter;

    public JsonLoginAuthenticationFilter(
            AuthenticationManager authenticationManager,
            JsonLoginAuthenticationConverter authenticationConverter,
            ApiSecurityErrorWriter errorWriter,
            CsrfTokenRepository csrfTokenRepository,
            SecurityContextRepository securityContextRepository
    ) {

        super(
                PathPatternRequestMatcher.pathPattern(
                        HttpMethod.POST,
                        "/api/auth/login"
                ),
                authenticationManager
        );

        this.errorWriter = errorWriter;

        setAuthenticationConverter(authenticationConverter);

        setSessionAuthenticationStrategy(
                new CompositeSessionAuthenticationStrategy(
                        List.of(
                                new ChangeSessionIdAuthenticationStrategy(),
                                new CsrfAuthenticationStrategy(csrfTokenRepository)
                        )
                )
        );

        setSecurityContextRepository(securityContextRepository);

        setAuthenticationSuccessHandler(
                (request, response, authentication) -> {

                    response.setStatus(HttpServletResponse.SC_OK);
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    response.setCharacterEncoding("UTF-8");
                    response.setHeader("Cache-Control", "no-store");

                    response.getWriter().write(
                            "{\"authenticated\":true}"
                    );
                }
        );

        setAuthenticationFailureHandler(
                (request, response, exception) ->
                        errorWriter.write(
                                request,
                                response,
                                HttpStatus.UNAUTHORIZED,
                                "Invalid email or password."
                        )
        );
    }
}
