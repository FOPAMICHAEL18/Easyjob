package com.galand.prestavice.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CreateUserDTO {

    @NotBlank(message = "Veuillez renseigner votre prenom")
    private String firstname;

    @NotBlank(message = "Veuillez renseigner votre nom")
    private String lastname;

    @NotBlank(message = "Veuillez renseigner votre numero de telephone")
    private String phone;

    @NotBlank(message = "Veuillez renseigner votre email")
    @Email(message = "Email invalide")
    private String email;

    @NotBlank(message = "Veuillez creer un mot de passe")
    @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caracteres")
    private String password;

    private String picture;

    // "client" ou "artisan" — traduit en UserRole via RoleMapper
    private String role;
}
