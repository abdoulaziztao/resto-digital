package com.resto.digital.dto

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Positive
import java.util.*

data class DishRequest (
    @field:NotBlank(message = "Le nom du plat est obligatoire")
    val name: String,
    val description: String? = null,
    @field:Positive(message = "Le prix du plat doit etre positive")
    val price: Int,
    val available: Boolean = true,
    val displayOrder: Int = 0,
    val stockQty: Int? = null,
    val imageUrl: String? = null,
    val categoryId: UUID,
)

data class DishResponse (
    val id: UUID,
    val name: String,
    val description: String?,
    val price: Int,
    val available: Boolean,
    val displayOrder: Int,
    val stockQty: Int?,
    val imageUrl: String?,
    val categoryId: UUID,
)