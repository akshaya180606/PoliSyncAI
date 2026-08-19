package com.polisync.polisync.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.Map;

@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {
    private final boolean success = false;
    private final String message;
    private final String errorCode;
    private final Instant timestamp;
    private final Map<String, String> fieldErrors;

    public static ErrorResponse of(String message, String errorCode) {
        return ErrorResponse.builder()
                .message(message)
                .errorCode(errorCode)
                .timestamp(Instant.now())
                .build();
    }

    public static ErrorResponse withFields(String message, String errorCode,
                                           Map<String, String> fieldErrors) {
        return ErrorResponse.builder()
                .message(message)
                .errorCode(errorCode)
                .timestamp(Instant.now())
                .fieldErrors(fieldErrors)
                .build();
    }
}
