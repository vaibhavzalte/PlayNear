package com.uv.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "venues", indexes = {
        @Index(name = "idx_venues_coords", columnList = "latitude,longitude")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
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
}
