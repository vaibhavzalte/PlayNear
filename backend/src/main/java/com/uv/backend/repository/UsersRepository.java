package com.uv.backend.repository;

import com.uv.backend.model.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsersRepository extends JpaRepository<Users, Long> {
    //    Users findByName(String username);
    Optional<Users> findByEmail(String email);

    boolean existsByEmail(String email);
}
