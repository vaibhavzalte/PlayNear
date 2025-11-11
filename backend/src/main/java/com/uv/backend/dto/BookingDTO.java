package com.uv.backend.dto;

import com.uv.backend.model.Booking.BookingStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingDTO {
    private Long id;
    private String sport;
    private LocalDate bookingDate;
    private LocalTime startTime;
    private int hour;
    private BookingStatus status;

    private Long venueId;
    private Long userId;
}
