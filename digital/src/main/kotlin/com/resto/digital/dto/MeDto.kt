package com.resto.digital.dto

import com.resto.digital.enums.Role
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Pattern
import java.util.*

data class MyRestaurantResponse(
    val id: UUID,
    val name: String,
    val phone: String?,
    val city: String?,
    val address: String?,
    val district: String?,
    val description: String?,
    val logo: String?,
    val coverImage: String?,
)

data class MeResponse(
    val id: UUID,
    val name: String,
    val email: String,
    val role: Role,
    val restaurant: MyRestaurantResponse?,          // vide pour le SUPER_ADMIN
    val subscription: SubscriptionStatusResponse?,  // vide pour le SUPER_ADMIN
)

data class UpdateRestaurantRequest(
    @field:NotBlank(message = "Le nom du restaurant est obligatoire")
    val name: String,
    val phone: String? = null,
    val city: String? = null,
    val address: String? = null,
    val district: String? = null,
    val description: String? = null,
    @field:Pattern(regexp = "^https?://.+", message = "Le logo doit être une adresse http(s)")
    val logo: String? = null,
    @field:Pattern(regexp = "^https?://.+", message = "L'image de couverture doit être une adresse http(s)")
    val coverImage: String? = null,
)