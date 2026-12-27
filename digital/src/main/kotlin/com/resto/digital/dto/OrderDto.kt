package com.resto.digital.dto

import com.resto.digital.enums.OrderStatus
import com.resto.digital.enums.OrderType
import jakarta.validation.Valid
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.NotEmpty
import jakarta.validation.constraints.Positive
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.*


data class OrderRequest(
    val orderType: OrderType,
    @field:Size(max = 80, message = "Le nom ne peut pas dépasser 80 caractères")
    val customerName: String? = null,
    val restaurantId: UUID? = null,
    @field:Size(max = 64)
    val qrToken: String? = null,
    @field:NotEmpty(message = "La commande doit contenir au moins un plat")
    @field:Valid
    val lines: List<OrderLineRequest>
)

data class OrderLineRequest(
    val dishId: UUID,
    @field:Positive(message = "La quantité doit être positive")
    @field:Max(20, message = "Quantité maximale : 20 par plat")
    val quantity: Int,
    @field:Size(max = 200, message = "La note ne peut pas dépasser 200 caractères")
    val note: String? = null,
    @field:Size(max = 50, message = "Le nom du convive ne peut pas dépasser 50 caractères")
    val guestName: String? = null
)

data class OrderResponse(
    val id: UUID,
    val orderType: OrderType,
    val orderStatus: OrderStatus,
    val tableNumber: String?,
    val customerName: String?,
    val totalAmount: Int,
    val paid: Boolean,
    val createdAt: Instant,
    val orderNumber: Int,
    val lines: List<OrderLineResponse>
)

data class OrderLineResponse(
    val id: UUID,
    val dishName: String,
    val quantity: Int,
    val unitPrice: Int,
    val note: String?,
    val guestName: String?
)

data class UpdateOrderStatusRequest (val status: OrderStatus)

data class OrderEvent(val restaurantId: UUID, val order: OrderResponse)

data class TrackingLine( val dishName: String, val quantity: Int)

data class TrackingResponse (
    val status: OrderStatus,
    val tableNumber: String?,
    val orderType: OrderType,
    val lines: List<TrackingLine>,
    val totalAmount: Int,
    val orderNumber: Int,
    val createdAt: Instant
)
