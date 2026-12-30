package com.myportfolio.message;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.ZoneId;
import java.util.concurrent.atomic.AtomicReference;

class ContactMessageRateLimiterTest {

    private static final String CLIENT_IP = "127.0.0.1";

    private MutableClock clock;
    private ContactMessageRateLimiter rateLimiter;


    private static class MutableClock extends Clock {

        private final AtomicReference<Instant> currentInstant;
        private final ZoneId zone;

        MutableClock(Instant initialInstant, ZoneId zone) {
            this.currentInstant = new AtomicReference<>(initialInstant);
            this.zone = zone;
        }

        void advance(Duration duration) {
            currentInstant.updateAndGet(instant -> instant.plus(duration));
        }

        @Override
        public ZoneId getZone() {
            return zone;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return new MutableClock(currentInstant.get(), zone);
        }

        @Override
        public Instant instant() {
            return currentInstant.get();
        }
    }

    @BeforeEach
    void setUp() {
        clock = new MutableClock(
                Instant.parse("2026-12-17T12:00:00Z"),
                ZoneOffset.UTC
        );

        rateLimiter = new ContactMessageRateLimiter(clock);
    }

    @Test
    void shouldAllowFiveSubmissions() {

        for (int i = 0; i < 5; i++) {
            rateLimiter.checkLimit(CLIENT_IP);
        }
    }

    @Test
    void shouldRejectSixthSubmission() {

        for (int i = 0; i < 5; i++) {
            rateLimiter.checkLimit(CLIENT_IP);
        }

        assertThatThrownBy(() -> rateLimiter.checkLimit(CLIENT_IP))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(exception ->
                        assertThat(((ResponseStatusException) exception)
                                .getStatusCode().value())
                                .isEqualTo(429)
                );
    }

    @Test
    void shouldAllowDifferentClientsIndependentLimits() {

        for (int i = 0; i < 5; i++) {
            rateLimiter.checkLimit(CLIENT_IP);
        }

        rateLimiter.checkLimit("192.168.1.10");
    }

    @Test
    void shouldAllowSubmissionAfterWindowExpires() {

        for (int i = 0; i < 5; i++) {
            rateLimiter.checkLimit(CLIENT_IP);
        }

        assertThatThrownBy(() -> rateLimiter.checkLimit(CLIENT_IP))
                .isInstanceOf(ResponseStatusException.class);

        clock.advance(Duration.ofMinutes(16));

        rateLimiter.checkLimit(CLIENT_IP);
    }
}