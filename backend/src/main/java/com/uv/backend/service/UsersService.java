package com.uv.backend.service;

import com.uv.backend.jwt.JwtService;
import com.uv.backend.model.Users;
import com.uv.backend.repository.UsersRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsersService {
    private final UsersRepository usersRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    @Autowired
    AuthenticationProvider authenticationProvider;
    @Autowired
    JwtService jwtService;

    public UsersService(UsersRepository usersRepository) {
        this.usersRepository = usersRepository;
    }

    public List<Users> getListOfUsers() {
        return usersRepository.findAll();
    }

    public Users createUser(Users user) {
        user.setPassword(encoder.encode(user.getPassword()));
        return usersRepository.save(user);
    }

    public String verify(Users user) {
        Authentication authenticate = authenticationProvider.authenticate(new UsernamePasswordAuthenticationToken(user.getEmail(), user.getPassword()));
        if (authenticate.isAuthenticated()) {
            Users dbUser = usersRepository.findByEmail(user.getEmail())
                    .orElseThrow(() -> {
                        return new UsernameNotFoundException("User not found");
                    });
            user.setRole(dbUser.getRole());
            return jwtService.generateToken(user);
        }
        return "fail";
    }
}
