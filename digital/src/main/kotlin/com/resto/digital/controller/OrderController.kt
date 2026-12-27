package com.resto.digital.controller

import com.resto.digital.dto.OrderRequest
import com.resto.digital.dto.OrderResponse
import com.resto.digital.dto.UpdateOrderStatusRequest
import com.resto.digital.security.CurrentUser
import com.resto.digital.security.RateLimitService
import com.resto.digital.service.OrderService
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.security.SecurityRequirement
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.util.*

@Tag(name = "Commandes (dashboard)")
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/api/orders")
class OrderController (
    private val orderService: OrderService,
    private val rateLimit: RateLimitService,
    private val currentUser: CurrentUser
) {
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@Valid @RequestBody body: OrderRequest, request: HttpServletRequest): OrderResponse {
        rateLimit.check("orders-ip", request.remoteAddr, 30, 60)   // "calls-ip" pour les appels
        return orderService.create(body)
    }

    @Operation(summary = "Commandes actives du restaurant",
        description = "Retourne les commandes non terminées. Le restaurant est lu dans le jeton.")
    @GetMapping
    fun listActive() = orderService.listActive(currentUser.restaurantId())

    @PatchMapping("/{id}/status")
    fun updateStatus(@PathVariable id: UUID, @RequestBody request: UpdateOrderStatusRequest) =
        orderService.updateOrderStatus(id, request.status, currentUser.restaurantId())

    @PatchMapping("/{id}/paid")
    fun updatePaid(@PathVariable id: UUID) =
         orderService.markAsPaid(id, currentUser.restaurantId())

    @GetMapping("/{id}/tracking")
    fun tracking(@PathVariable id: UUID) = orderService.tracking(id)
}