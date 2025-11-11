package com.uv.backend.service;

import com.uv.backend.jwt.JwtService;
import com.uv.backend.model.Users;
import com.uv.backend.model.Venue;
import com.uv.backend.repository.UsersRepository;
import com.uv.backend.repository.VenueRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VenueService {
    @Autowired
    private VenueRepository venueRepository;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private UsersRepository userRepository;

    public Venue createVenue(Venue venue, HttpServletRequest request) {
        try {
            String token = request.getHeader("Authorization");
            if (token != null && token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            String email = jwtService.extractUsername(token);
            Users owner = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Owner not found"));
            venue.setOwner(owner);
            return venueRepository.save(venue);
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    public List<Venue> getListOfVenues() {
        return venueRepository.findAll();
    }

    public Venue getVenueById(Long id) {
        return venueRepository.findById(id).orElse(null);
    }

    public List<Venue> findNearby(Double lat, Double lng, Double radius) {
        return venueRepository.findNearby(lat, lng, radius);
    }

    public List<Venue> getListOfVenuesOfLoginUser(HttpServletRequest request) {
        String token = request.getHeader("Authorization");
        if (token == null || !token.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid token");
        }
        token = token.substring(7);
        String email = jwtService.extractUsername(token);
        if (email == null) {
            throw new RuntimeException("Invalid token: email not found");
        }
        Users user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return venueRepository.findByOwner(user);
    }
}
