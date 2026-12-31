package com.myportfolio.config;

import com.myportfolio.common.exception.ApiSecurityErrorWriter;
import com.myportfolio.security.JsonLoginAuthenticationConverter;
import com.myportfolio.security.JsonLoginAuthenticationFilter;
import com.myportfolio.security.RestAccessDeniedHandler;
import com.myportfolio.security.RestAuthenticationEntryPoint;

import com.myportfolio.security.LoginRateLimiter;

import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.context.DelegatingSecurityContextRepository;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.RequestAttributeSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;

import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;

@Configuration
@ConditionalOnWebApplication(
        type = ConditionalOnWebApplication.Type.SERVLET
)
public class SecurityConfig {

    @Bean
    public SecurityContextRepository securityContextRepository() {

        return new DelegatingSecurityContextRepository(
                new RequestAttributeSecurityContextRepository(),
                new HttpSessionSecurityContextRepository()
        );
    }

    @Bean
    public CsrfTokenRepository csrfTokenRepository() {
        return new HttpSessionCsrfTokenRepository();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            AuthenticationManager authenticationManager,
            JsonLoginAuthenticationConverter authenticationConverter,
            ApiSecurityErrorWriter errorWriter,
            SecurityContextRepository securityContextRepository,
            CsrfTokenRepository csrfTokenRepository,
            RestAuthenticationEntryPoint authenticationEntryPoint,
            RestAccessDeniedHandler accessDeniedHandler,
            LoginRateLimiter loginRateLimiter
    ) throws Exception {

        JsonLoginAuthenticationFilter loginFilter =
                new JsonLoginAuthenticationFilter(
                        authenticationManager,
                        authenticationConverter,
                        errorWriter,
                        csrfTokenRepository,
                        securityContextRepository,
                        loginRateLimiter
                );

        http
                .securityContext(context -> context
                        .securityContextRepository(securityContextRepository)
                )

                .authorizeHttpRequests(authorize -> authorize

                                // Public portfolio endpoints
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/public/profile",
                                "/api/public/experience",
                                "/api/public/projects",
                                "/api/public/projects/*",
                                "/api/public/contact",
                                "/api/public/resume/*",
                                "/api/public/profile-images/*"
                        ).permitAll()

                                // Public contact message submission
                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/public/messages"
                                ).permitAll()

                                // Public login endpoint
                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/auth/login"
                                ).permitAll()

                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/auth/csrf"
                                ).permitAll()

                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/auth/me"
                                ).authenticated()

                                // Administrator endpoints
                                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                                .anyRequest().denyAll()
                )

                // Standardized API security error responses
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler)
                )

                // Keep CSRF protection enabled.

                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfTokenRepository)
                )

                // Use server-side HTTP sessions
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                        .sessionFixation(sessionFixation ->
                                sessionFixation.changeSessionId())
                )

                // Disable default browser authentication mechanisms
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)

                // Preserve existing logout behavior
                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .invalidateHttpSession(true)
                        .clearAuthentication(true)
                        .logoutSuccessHandler(
                                new HttpStatusReturningLogoutSuccessHandler(
                                        HttpStatus.NO_CONTENT
                                )
                        )
                )

                // Avoid creating sessions for denied requests
                .requestCache(AbstractHttpConfigurer::disable)

                // Register the JSON login filter in the Spring Security chain
                .addFilterAt(
                        loginFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
