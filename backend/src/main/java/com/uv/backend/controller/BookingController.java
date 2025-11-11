package com.uv.backend.controller;

import com.uv.backend.dto.BookingDTO;
import com.uv.backend.mapper.DtoMapper;
import com.uv.backend.model.Booking;
import com.uv.backend.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingDTO> createBooking(@RequestBody Booking booking, HttpServletRequest request) {
        return ResponseEntity.ok(DtoMapper.toBookingDTO(bookingService.create(booking, request)));
    }

}
