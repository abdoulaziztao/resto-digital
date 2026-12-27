package com.resto.digital.dto

import com.resto.digital.enums.AccessState
import jakarta.validation.constraints.NotBlank
import java.time.Instant

data class PlanResponse(
    val code: String,
    val name: String,
    val durationMonths: Int,
    val priceXof: Int
)

data class SubscriptionStatusResponse (
    val billingEnabled: Boolean,
    val state: AccessState,
    val planCode: String?,
    val endsAt: Instant?,
    val graceEndsAt: Instant?,
    val daysLeft: Long?,
)

data class ActivateSubscriptionRequest (
    @field:NotBlank(message = "Le plan est obligatoire")
    val planCode: String,
    @field:NotBlank(message = "La référence de paiement est obligatoire")
    val paymentReference: String,
)