package com.polisync.polisync.dto.incident;

import com.polisync.polisync.entity.IncidentNote;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class IncidentNoteResponse {
    private Long id;
    private String note;
    private String authorName;
    private Long authorId;
    private Instant createdAt;

    public static IncidentNoteResponse from(IncidentNote n) {
        return IncidentNoteResponse.builder()
                .id(n.getId())
                .note(n.getNote())
                .authorName(n.getAuthor() != null ? n.getAuthor().getFullName() : "System")
                .authorId(n.getAuthor() != null ? n.getAuthor().getId() : null)
                .createdAt(n.getCreatedAt())
                .build();
    }
}
