package com.galand.prestavice.user;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserDTO {
    private int id;
    private String firstname;
    private String lastname;
    private String phone;
    private String email;
    private String picture;
    private String role;
    private boolean quizPassed;
}
