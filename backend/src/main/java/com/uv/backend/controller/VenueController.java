package com.uv.backend.controller;

import com.uv.backend.model.Venue;
import com.uv.backend.service.VenueService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/venue")
public class VenueController {
    @Autowired
    private VenueService venueService;

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public Venue createVenue(@RequestBody Venue venue, HttpServletRequest headers) {
        return venueService.createVenue(venue, headers);
    }

    @GetMapping("/list")
    public List<Venue> listVenues(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) Double radius
    ) {
        if (lat != null && lng != null && radius != null) {
            return venueService.findNearby(lat, lng, radius);
        } else {
            return venueService.getListOfVenues();
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public Venue getVenueById(@PathVariable Long id) {
        return venueService.getVenueById(id);
    }
}
