package com.myportfolio.common.exception;

import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import org.springframework.http.HttpMethod;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.http.HttpInputMessage;
import org.springframework.http.converter.HttpMessageNotReadableException;

import org.springframework.web.bind.MethodArgumentNotValidException;

class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler exceptionHandler;
    private HttpServletRequest request;

    @BeforeEach
    void setUp() {
        exceptionHandler = new GlobalExceptionHandler();
        request = mock(HttpServletRequest.class);

        when(request.getRequestURI()).thenReturn("/api/test");
    }

    @Test
    void entityNotFoundShouldReturn404WithSafeMessage() {

        EntityNotFoundException exception =
                new EntityNotFoundException("Internal database details");

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleEntityNotFound(exception, request);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(404, response.getBody().status());
        assertEquals("Not Found", response.getBody().error());
        assertEquals(
                "The requested resource was not found.",
                response.getBody().message()
        );
        assertEquals("/api/test", response.getBody().path());
        assertNotNull(response.getBody().timestamp());
    }

    @Test
    void illegalArgumentShouldReturn400WithSafeMessage() {

        IllegalArgumentException exception =
                new IllegalArgumentException("Sensitive internal details");

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleIllegalArgument(exception, request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(400, response.getBody().status());
        assertEquals("Bad Request", response.getBody().error());
        assertEquals(
                "The request contains invalid data.",
                response.getBody().message()
        );
        assertEquals("/api/test", response.getBody().path());
        assertNotNull(response.getBody().timestamp());
    }


    @Test
    void methodArgumentNotValidShouldReturn400WithSafeMessage() {

        MethodArgumentNotValidException exception =
                mock(MethodArgumentNotValidException.class);

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleMethodArgumentNotValid(
                        exception,
                        request
                );

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(400, response.getBody().status());
        assertEquals("Bad Request", response.getBody().error());
        assertEquals(
                "The request contains invalid data.",
                response.getBody().message()
        );
        assertEquals("/api/test", response.getBody().path());
        assertNotNull(response.getBody().timestamp());
    }

    @Test
    void unexpectedExceptionShouldReturn500WithoutExposingDetails() {

        Exception exception =
                new RuntimeException("Database password or internal details");

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleUnexpectedException(exception, request);

        assertEquals(
                HttpStatus.INTERNAL_SERVER_ERROR,
                response.getStatusCode()
        );
        assertNotNull(response.getBody());

        assertEquals(500, response.getBody().status());
        assertEquals("Internal Server Error", response.getBody().error());
        assertEquals(
                "An unexpected error occurred.",
                response.getBody().message()
        );
        assertEquals("/api/test", response.getBody().path());
        assertNotNull(response.getBody().timestamp());
    }

    @Test
    void noResourceFoundShouldReturn404WithSafeMessage() {

        NoResourceFoundException exception =
                new NoResourceFoundException(
                        HttpMethod.GET,
                        "/missing-resource",null
                );

        when(request.getRequestURI())
                .thenReturn("/api/missing-resource");

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleNoResourceFound(exception, request);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(404, response.getBody().status());
        assertEquals("Not Found", response.getBody().error());
        assertEquals(
                "The requested resource was not found.",
                response.getBody().message()
        );
        assertEquals(
                "/api/missing-resource",
                response.getBody().path()
        );
        assertNotNull(response.getBody().timestamp());
    }


    @Test
    void responseStatusExceptionShouldPreserve401StatusAndMessage() {

        ResponseStatusException exception =
                new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Authentication is required."
                );

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleResponseStatusException(
                        exception,
                        request
                );

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(401, response.getBody().status());
        assertEquals("Unauthorized", response.getBody().error());
        assertEquals(
                "Authentication is required.",
                response.getBody().message()
        );
        assertEquals("/api/test", response.getBody().path());
        assertNotNull(response.getBody().timestamp());
    }

    @Test
    void responseStatusExceptionShouldPreserve403StatusAndMessage() {

        ResponseStatusException exception =
                new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "No valid role assigned."
                );

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleResponseStatusException(
                        exception,
                        request
                );

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(403, response.getBody().status());
        assertEquals("Forbidden", response.getBody().error());
        assertEquals(
                "No valid role assigned.",
                response.getBody().message()
        );
        assertEquals("/api/test", response.getBody().path());
        assertNotNull(response.getBody().timestamp());
    }

    @Test
    void responseStatusExceptionShouldUseFallbackWhenReasonIsMissing() {

        ResponseStatusException exception =
                new ResponseStatusException(HttpStatus.BAD_REQUEST);

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleResponseStatusException(
                        exception,
                        request
                );

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(400, response.getBody().status());
        assertEquals("Bad Request", response.getBody().error());
        assertEquals(
                "Bad Request",
                response.getBody().message()
        );
        assertEquals("/api/test", response.getBody().path());
    }

    @Test
    void responseStatusExceptionShouldHandleUnknownHttpStatus() {

        ResponseStatusException exception =
                new ResponseStatusException(
                        HttpStatusCode.valueOf(499),
                        null
                );

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleResponseStatusException(
                        exception,
                        request
                );

        assertEquals(499, response.getStatusCode().value());
        assertNotNull(response.getBody());

        assertEquals(499, response.getBody().status());
        assertEquals("HTTP Error", response.getBody().error());
        assertEquals("HTTP Error", response.getBody().message());
        assertEquals("/api/test", response.getBody().path());
    }


    @Test
    void httpMessageNotReadableShouldReturn400WithSafeMessage() {

        HttpMessageNotReadableException exception =
                new HttpMessageNotReadableException(
                        "Internal JSON parsing details",
                        mock(HttpInputMessage.class)
                );

        ResponseEntity<ApiErrorResponse> response =
                exceptionHandler.handleHttpMessageNotReadable(
                        exception,
                        request
                );

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());

        assertEquals(400, response.getBody().status());
        assertEquals("Bad Request", response.getBody().error());
        assertEquals(
                "The request contains invalid data.",
                response.getBody().message()
        );
        assertEquals("/api/test", response.getBody().path());
        assertNotNull(response.getBody().timestamp());
    }
}
