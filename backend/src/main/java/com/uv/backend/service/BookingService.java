package com.uv.backend.service;

import com.uv.backend.jwt.JwtService;
import com.uv.backend.model.Booking;
import com.uv.backend.model.Users;
import com.uv.backend.repository.BookingRepository;
import com.uv.backend.repository.UsersRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UsersRepository usersRepository;
    private final JwtService jwtService;

    public Booking create(Booking booking, HttpServletRequest request) {
        String token = request.getHeader("Authorization");
        if (token == null || !token.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid token");
        }
        token = token.substring(7);
        String email = jwtService.extractUsername(token);
        if (email == null) {
            throw new RuntimeException("Invalid token: email not found");
        }
        Users user = usersRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        booking.setUser(user);
        booking.setStatus(Booking.BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }
}
