package com.resto.digital.dto

import com.resto.digital.enums.Role
import jakarta.validation.constraints.NotBlank

data class PlatformLoginRequest(
    @field:NotBlank(message = "L'email est obligatoire")
    val email: String,
    @field:NotBlank(message = "Le mot de passe est obligatoire")
    val password: String,
    @field:NotBlank(message = "Le mot de passe est obligatoire")
    val code: String,
)

data class PlatformLoginResponse(
    val token: String,
    val role: Role,
    val name: String,
)