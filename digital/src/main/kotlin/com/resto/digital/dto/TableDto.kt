package com.resto.digital.dto

import com.resto.digital.enums.TableStatus
import jakarta.validation.constraints.NotBlank
import java.util.*

data class TableRequest (
    @field:NotBlank(message = "Un numero est requi pour la creation de cette table")
    val number: String,
)

data class TableResponse(
    val id: UUID,
    val number: String,
    val qrToken: String,
    val status: TableStatus,
    val restaurantId: UUID,
)