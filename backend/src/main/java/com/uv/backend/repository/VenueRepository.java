package com.uv.backend.repository;

import com.uv.backend.model.Users;
import com.uv.backend.model.Venue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VenueRepository extends JpaRepository<com.uv.backend.model.Venue, Long> {
    // Haversine search (km)
    @Query(value = """
            SELECT v.*, 
                   (6371 * acos(
                       LEAST(1.0,
                           cos(radians(:lat)) * cos(radians(v.latitude)) *
                           cos(radians(v.longitude) - radians(:lng)) +
                           sin(radians(:lat)) * sin(radians(v.latitude))
                       )
                   )) AS distance
            FROM venues v
            WHERE v.active = true
              AND v.latitude IS NOT NULL
              AND v.longitude IS NOT NULL
              AND (6371 * acos(
                       LEAST(1.0,
                           cos(radians(:lat)) * cos(radians(v.latitude)) *
                           cos(radians(v.longitude) - radians(:lng)) +
                           sin(radians(:lat)) * sin(radians(v.latitude))
                       )
                   )) <= :radiusKm
            ORDER BY distance ASC
            """, nativeQuery = true)
    List<Venue> findNearby(
            @Param("lat") double lat,
            @Param("lng") double lng,
            @Param("radiusKm") double radiusKm
    );

    List<Venue> findByOwner(Users owner);
}

