package com.uv.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VenueDTO {
    private Long id;
    private String name;
    private String sport;
    private Double latitude;
    private Double longitude;
    private String address;
    private Integer pricePerHour;
    private String amenities;
    private String photos;
    private Boolean active;
    private UsersDTO owner;  // optional (if you want to include owner's info)
    private List<BookingDTO> bookings; // optional if you want to include bookings
}
