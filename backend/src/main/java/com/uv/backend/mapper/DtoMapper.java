package com.uv.backend.mapper;

import com.uv.backend.dto.BookingDTO;
import com.uv.backend.dto.UsersDTO;
import com.uv.backend.dto.VenueDTO;
import com.uv.backend.model.Booking;
import com.uv.backend.model.Users;
import com.uv.backend.model.Venue;

import java.util.List;
import java.util.stream.Collectors;

public class DtoMapper {

    public static UsersDTO toUsersDTO(Users user) {
        if (user == null) return null;
        return UsersDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .build();
    }

    public static List<UsersDTO> toUsersDTOList(List<Users> users) {
        return users.stream()
                .map(DtoMapper::toUsersDTO)
                .collect(Collectors.toList());
    }

    public static BookingDTO toBookingDTO(Booking booking) {
        if (booking == null) return null;
        return BookingDTO.builder()
                .id(booking.getId())
                .sport(booking.getSport())
                .bookingDate(booking.getBookingDate())
                .startTime(booking.getStartTime())
                .hour(booking.getHour())
                .status(booking.getStatus())
                .venueId(booking.getVenue() != null ? booking.getVenue().getId() : null)
                .userId(booking.getUser() != null ? booking.getUser().getId() : null)
                .build();
    }

    public static VenueDTO toVenueDTO(Venue venue) {
        if (venue == null) return null;
        return VenueDTO.builder()
                .id(venue.getId())
                .name(venue.getName())
                .sport(venue.getSport())
                .latitude(venue.getLatitude())
                .longitude(venue.getLongitude())
                .address(venue.getAddress())
                .pricePerHour(venue.getPricePerHour())
                .amenities(venue.getAmenities())
                .photos(venue.getPhotos())
                .active(venue.getActive())
                .owner(toUsersDTO(venue.getOwner()))
                .bookings(venue.getBookings() != null ?
                        venue.getBookings().stream().map(DtoMapper::toBookingDTO).collect(Collectors.toList())
                        : null)
                .build();
    }

    public static List<VenueDTO> toVenueDTOList(List<Venue> venues) {
        return venues.stream().map(DtoMapper::toVenueDTO).collect(Collectors.toList());
    }
}
