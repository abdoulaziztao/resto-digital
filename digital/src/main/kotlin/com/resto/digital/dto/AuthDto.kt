package com.resto.digital.dto

import com.resto.digital.enums.Role
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.*

data class RegisterRequest(
    @field:NotBlank(message = "Le nom du restaurant est obligatoire")
    @field:Size(max = 100)
    val restaurantName: String,

    @field:NotBlank(message = "Votre nom est obligatoire")
    @field:Size(max = 100)
    val ownerName: String,

    @field:NotBlank(message = "L'email est obligatoire")
    @field:Email(message = "Email invalide")
    @field:Size(max = 254)
    val email: String,

    @field:Size(min = 8, max = 72, message = "Le mot de passe doit contenir entre 8 et 72 caractères")
    val password: String,

    @field:Size(max = 100)
    val phone: String? = null,
    @field:Size(max = 100)
    val city: String? = null,
    @field:Size(max = 255)
    val address: String? = null,
)

data class RegisterResponse(
    val restaurantId: UUID,
    val userId: UUID,
    val email: String,
    val role: Role,
    val trialEndsAt: Instant,
    val verificationRequired: Boolean
)

data class LoginRequest(
    @field:NotBlank(message = "L'email est obligatoire")
    val email: String,
    @field:NotBlank(message = "Le mot de passe est obligatoire")
    val password: String,
)

data class LoginResponse(
    val token: String,
    val role: Role,
    val restaurantId: UUID?,
    val name: String,
)

data class VerifyEmailRequest(
    @field:NotBlank
    @field:Size(max = 200)
    val token: String
)
data class EmailRequest(
    @field:NotBlank
    @field:Email
    @field:Size(max = 254)
    val email: String
)
data class ResetPasswordRequest(
    @field:NotBlank
    @field:Size(max = 200)
    val token: String,
    @field:Size(min = 8, max = 72, message = "Le mot de passe doit contenir entre 8 et 72 caractères")
    val newPassword: String,
)