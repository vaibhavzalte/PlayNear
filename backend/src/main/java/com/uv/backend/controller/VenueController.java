package com.uv.backend.controller;

import com.uv.backend.dto.VenueDTO;
import com.uv.backend.mapper.DtoMapper;
import com.uv.backend.model.Venue;
import com.uv.backend.service.VenueService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/venue")
public class VenueController {
    @Autowired
    private VenueService venueService;

    @PostMapping("/create")
//    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER')")
    public VenueDTO createVenue(@RequestBody Venue venue, HttpServletRequest headers) {
        return DtoMapper.toVenueDTO(venueService.createVenue(venue, headers));
    }

    @GetMapping("/list")
    public List<VenueDTO> listVenues(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) Double radius
    ) {
        if (lat != null && lng != null && radius != null) {
            return DtoMapper.toVenueDTOList(venueService.findNearby(lat, lng, radius));
        } else {
            return DtoMapper.toVenueDTOList(venueService.getListOfVenues());
        }
    }

    @GetMapping("/user")
    public List<VenueDTO> listVeuesOfLoginUser(HttpServletRequest request) {
        return DtoMapper.toVenueDTOList(venueService.getListOfVenuesOfLoginUser(request));
    }

    @GetMapping("/{id}")
//    @PreAuthorize("hasAnyRole('ADMIN', 'OWNER','PLAYER')")
    public VenueDTO getVenueById(@PathVariable Long id) {
        return DtoMapper.toVenueDTO(venueService.getVenueById(id));
    }
}
