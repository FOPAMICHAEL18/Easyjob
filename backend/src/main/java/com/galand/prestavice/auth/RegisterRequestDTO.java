package com.galand.prestavice.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequestDTO {

    @NotBlank(message = "Veuillez renseigner votre nom complet")
    private String name;

    @NotBlank(message = "Veuillez renseigner votre email")
    @Email(message = "Email invalide")
    private String email;

    @NotBlank(message = "Veuillez renseigner votre numero de telephone")
    private String phone;

    @NotBlank(message = "Veuillez creer un mot de passe")
    @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caracteres")
    private String password;

    // "client" ou "artisan"
    @NotBlank
    private String role;
}
