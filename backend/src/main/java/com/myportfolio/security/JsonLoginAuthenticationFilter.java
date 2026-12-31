package com.myportfolio.security;

import com.myportfolio.common.exception.ApiSecurityErrorWriter;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AbstractAuthenticationProcessingFilter;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfTokenRepository;

import java.io.IOException;
import java.util.List;

public class JsonLoginAuthenticationFilter
        extends AbstractAuthenticationProcessingFilter {

    private final ApiSecurityErrorWriter errorWriter;
    private final LoginRateLimiter loginRateLimiter;

    public JsonLoginAuthenticationFilter(
            AuthenticationManager authenticationManager,
            JsonLoginAuthenticationConverter authenticationConverter,
            ApiSecurityErrorWriter errorWriter,
            CsrfTokenRepository csrfTokenRepository,
            SecurityContextRepository securityContextRepository,
            LoginRateLimiter loginRateLimiter
    ) {

        super(
                PathPatternRequestMatcher.pathPattern(
                        HttpMethod.POST,
                        "/api/auth/login"
                ),
                authenticationManager
        );

        this.errorWriter = errorWriter;
        this.loginRateLimiter = loginRateLimiter;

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

                    loginRateLimiter.resetFailures(request.getRemoteAddr());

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
                (request, response, exception) -> {

                    if (exception instanceof LoginRateLimitExceededException) {
                        response.setHeader("Retry-After", "300");
                        errorWriter.write(
                                request,
                                response,
                                HttpStatus.TOO_MANY_REQUESTS,
                                "Too many failed login attempts. Please try again later."
                        );
                        return;
                    }


                    errorWriter.write(
                            request,
                            response,
                            HttpStatus.UNAUTHORIZED,
                            "Invalid email or password."
                    );
                }
        );
    }

    @Override
    public Authentication attemptAuthentication(
            HttpServletRequest request,
            HttpServletResponse response
    ) throws AuthenticationException, IOException, ServletException {

        String clientIp = request.getRemoteAddr();

        if (loginRateLimiter.isBlocked(clientIp)) {
            throw new LoginRateLimitExceededException();
        }

        try {
            return super.attemptAuthentication(request, response);
        } catch (AuthenticationException exception) {


            if (!(exception instanceof LoginRateLimitExceededException)) {
                loginRateLimiter.recordFailure(clientIp);
            }

            throw exception;
        }
    }
}