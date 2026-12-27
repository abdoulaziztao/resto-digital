package com.resto.digital.dto

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class ChangePasswordRequest(
    @field:NotBlank(message = "Le mot de passe actuel est obligatoire")
    val currentPassword: String,
    @field:Size(min = 8, max = 72, message = "Le nouveau mot de passe doit contenir entre 8 et 72 caractères")
    val newPassword: String,
)