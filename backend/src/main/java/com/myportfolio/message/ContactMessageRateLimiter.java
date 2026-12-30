package com.myportfolio.message;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class ContactMessageRateLimiter {

    private static final int MAX_SUBMISSIONS = 5;

    private static final int MAX_TRACKED_CLIENTS = 10_000;

    private static final Duration WINDOW = Duration.ofMinutes(15);

    private final Clock clock;

    private final Map<String, Deque<Instant>> submissions =
            new LinkedHashMap<>(16, 0.75f, true);

    public ContactMessageRateLimiter() {
        this(Clock.systemUTC());
    }

    ContactMessageRateLimiter(Clock clock) {
        this.clock = clock;
    }

    public synchronized void checkLimit(String clientIp) {

        Instant now = clock.instant();
        Instant windowStart = now.minus(WINDOW);

        Deque<Instant> clientSubmissions =
                submissions.get(clientIp);

        if (clientSubmissions == null) {
            clientSubmissions = new ArrayDeque<>();
            submissions.put(clientIp, clientSubmissions);
        }

        while (!clientSubmissions.isEmpty()
                && !clientSubmissions.peekFirst().isAfter(windowStart)) {
            clientSubmissions.removeFirst();
        }

        if (clientSubmissions.size() >= MAX_SUBMISSIONS) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Too many messages submitted. Please try again later."
            );
        }

        clientSubmissions.addLast(now);

        evictExcessClients();
    }

    private void evictExcessClients() {

        Iterator<Map.Entry<String, Deque<Instant>>> iterator =
                submissions.entrySet().iterator();

        while (submissions.size() > MAX_TRACKED_CLIENTS
                && iterator.hasNext()) {
            iterator.next();
            iterator.remove();
        }
    }
}