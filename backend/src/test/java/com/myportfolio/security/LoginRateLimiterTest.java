package com.myportfolio.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

class LoginRateLimiterTest {

    private static final String CLIENT_IP = "127.0.0.1";

    private MutableClock clock;
    private LoginRateLimiter rateLimiter;

    private static class MutableClock extends Clock {

        private final AtomicReference<Instant> currentInstant;
        private final ZoneId zone;

        MutableClock(Instant initialInstant, ZoneId zone) {
            this.currentInstant = new AtomicReference<>(initialInstant);
            this.zone = zone;
        }

        void advance(Duration duration) {
            currentInstant.updateAndGet(
                    instant -> instant.plus(duration)
            );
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
                Instant.parse("2026-12-30T12:00:00Z"),
                ZoneOffset.UTC
        );

        rateLimiter = new LoginRateLimiter(clock);
    }

    

    @Test
    void shouldBlockAfterTenFailedAttempts() {

        for (int i = 0; i < 10; i++) {
            rateLimiter.recordFailure(CLIENT_IP);
        }

        assertThat(rateLimiter.isBlocked(CLIENT_IP)).isTrue();
    }

    @Test
    void shouldTrackDifferentClientsIndependently() {

        for (int i = 0; i < 10; i++) {
            rateLimiter.recordFailure(CLIENT_IP);
        }

        assertThat(rateLimiter.isBlocked(CLIENT_IP)).isTrue();
        assertThat(rateLimiter.isBlocked("192.168.1.10")).isFalse();
    }

    @Test
    void shouldAllowAttemptsAfterWindowExpires() {

        for (int i = 0; i < 10; i++) {
            rateLimiter.recordFailure(CLIENT_IP);
        }

        assertThat(rateLimiter.isBlocked(CLIENT_IP)).isTrue();

        clock.advance(Duration.ofMinutes(5));

        assertThat(rateLimiter.isBlocked(CLIENT_IP)).isFalse();
    }

    @Test
    void shouldKeepRecentFailuresWithinRollingWindow() {

        for (int i = 0; i < 5; i++) {
            rateLimiter.recordFailure(CLIENT_IP);
        }

        clock.advance(Duration.ofMinutes(4));

        for (int i = 0; i < 5; i++) {
            rateLimiter.recordFailure(CLIENT_IP);
        }

        assertThat(rateLimiter.isBlocked(CLIENT_IP)).isTrue();

        clock.advance(Duration.ofMinutes(1));

        assertThat(rateLimiter.isBlocked(CLIENT_IP)).isFalse();
    }

    @Test
    void shouldResetFailedAttempts() {

        for (int i = 0; i < 10; i++) {
            rateLimiter.recordFailure(CLIENT_IP);
        }

        assertThat(rateLimiter.isBlocked(CLIENT_IP)).isTrue();

        rateLimiter.reset();

        assertThat(rateLimiter.isBlocked(CLIENT_IP)).isFalse();
    }
}