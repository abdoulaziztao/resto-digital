package com.resto.digital.dto

import com.resto.digital.enums.Role
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.*

data class CreateStaffRequest(
    @field:NotBlank(message = "Le nom est obligatoire")
    val name: String,
    @field:NotBlank(message = "L'email est obligatoire")
    @field:Email(message = "Email invalide")
    val email: String,
    @field:Size(min = 8, max = 72, message = "Le mot de passe doit contenir entre 8 et 72 caractères")
    val password: String,
)

data class StaffResponse(
    val id: UUID, val name: String, val email: String,
    val role: Role, val active: Boolean, val createdAt: Instant,
)