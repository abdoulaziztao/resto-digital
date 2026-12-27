package com.resto.digital.dto

import com.resto.digital.enums.ServiceCallType
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.*

data class ServiceCallRequest(
    @field:NotBlank(message = "Le qrToken est obligatoire")
    @field:Size(max = 64)
    val qrToken: String,
    val type: ServiceCallType,
)

data class ServiceCallResponse(
    val id: UUID,
    val type: ServiceCallType,
    val tableNumber: String,
    val resolved: Boolean,
    val createdAt: Instant,
)

data class ServiceCallEvent(
    val restaurantId: UUID,
    val call: ServiceCallResponse
)