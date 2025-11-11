package com.uv.backend.dto;

import com.uv.backend.model.Users.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsersDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private Role role;
}
