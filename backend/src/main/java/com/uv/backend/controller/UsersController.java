package com.uv.backend.controller;

import com.uv.backend.dto.UsersDTO;
import com.uv.backend.mapper.DtoMapper;
import com.uv.backend.model.Users;
import com.uv.backend.service.UsersService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
@Slf4j
public class UsersController {
    private final UsersService usersService;

    public UsersController(UsersService usersService) {
        this.usersService = usersService;
    }

    @GetMapping("/health")
    public String healthCheck() {
        return "OK";
    }

    @PostMapping("/register")
    public UsersDTO createUsers(@RequestBody Users user) {
        log.info("Creating user with email: {}", user.getEmail());
        return DtoMapper.toUsersDTO(usersService.createUser(user));
    }

    @PostMapping("/login")
    public String login(@RequestBody Users user) {

        return usersService.verify(user);
    }

    @GetMapping
//    @PreAuthorize("hasRole('ADMIN')")
    public List<UsersDTO> getUserList() {
        return DtoMapper.toUsersDTOList(usersService.getListOfUsers());
    }
}
