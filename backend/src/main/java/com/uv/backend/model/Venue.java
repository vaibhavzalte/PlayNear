package com.uv.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "venues", indexes = {
        @Index(name = "idx_venues_coords", columnList = "latitude,longitude")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Venue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne()
    private Users owner; // OWNER role

    @Column(nullable = false)
    private String name;

    private String sport; // "football", "badminton", etc.

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(length = 500)
    private String address;

    private Integer pricePerHour;

    @Column(length = 1000)
    private String amenities; // CSV for

    @Column(length = 1000)
    private String photos;    // CSV of URLs for MVP

    private Boolean active = true;
    @OneToMany(mappedBy = "venue", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference(value = "venue-booking")
    @ToString.Exclude
    private List<Booking> bookings;
}
