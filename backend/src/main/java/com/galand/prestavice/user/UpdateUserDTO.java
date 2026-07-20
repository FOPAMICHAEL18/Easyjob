package com.galand.prestavice.user;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UpdateUserDTO {
    private String firstname;
    private String lastname;
    private String phone;
    private String picture;
    private Boolean quizPassed;
}
