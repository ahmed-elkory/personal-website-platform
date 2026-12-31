package com.myportfolio.security;

import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class LoginRateLimiter {

    private static final int MAX_FAILED_ATTEMPTS = 10;
    private static final int MAX_TRACKED_CLIENTS = 10_000;
    private static final Duration WINDOW = Duration.ofMinutes(5);

    private final Clock clock;

    private final Map<String, Deque<Instant>> failures =
            new LinkedHashMap<>(16, 0.75f, true);

    public LoginRateLimiter() {
        this(Clock.systemUTC());
    }

    LoginRateLimiter(Clock clock) {
        this.clock = clock;
    }

    public synchronized boolean isBlocked(String clientIp) {
        if (clientIp == null || clientIp.isBlank()) {
            return false;
        }

        Deque<Instant> clientFailures = failures.get(clientIp);

        if (clientFailures == null) {
            return false;
        }

        removeExpiredFailures(clientFailures);

        if (clientFailures.isEmpty()) {
            failures.remove(clientIp);
            return false;
        }

        return clientFailures.size() >= MAX_FAILED_ATTEMPTS;
    }

    public synchronized void recordFailure(String clientIp) {
        if (clientIp == null || clientIp.isBlank()) {
            return;
        }

        Instant now = clock.instant();

        Deque<Instant> clientFailures =
                failures.computeIfAbsent(
                        clientIp,
                        ignored -> new ArrayDeque<>()
                );

        removeExpiredFailures(clientFailures);
        clientFailures.addLast(now);

        evictExcessClients();
    }

    private void removeExpiredFailures(Deque<Instant> clientFailures) {
        Instant windowStart = clock.instant().minus(WINDOW);

        while (!clientFailures.isEmpty()
                && !clientFailures.peekFirst().isAfter(windowStart)) {
            clientFailures.removeFirst();
        }
    }

    private void evictExcessClients() {
        Iterator<Map.Entry<String, Deque<Instant>>> iterator =
                failures.entrySet().iterator();

        while (failures.size() > MAX_TRACKED_CLIENTS
                && iterator.hasNext()) {
            iterator.next();
            iterator.remove();
        }
    }

    public synchronized void resetFailures(String clientIp) {
        if (clientIp == null || clientIp.isBlank()) {
            return;
        }

        failures.remove(clientIp);
    }

    synchronized void reset() {
        failures.clear();
    }
}
