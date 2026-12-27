package com.resto.digital.dto

import jakarta.validation.constraints.NotBlank
import java.util.*

data class CategoryRequest (
    @field:NotBlank(message = "Le nom de la categorie est obligatoire")
    val name: String,
    val description: String? = null,
    val displayOrder: Int
)

data class CategoryResponse (
    val id: UUID,
    val name: String,
    val description: String?,
    val displayOrder: Int,
    val restaurantId: UUID,
)
