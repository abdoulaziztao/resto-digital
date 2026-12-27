package com.resto.digital.controller

import com.resto.digital.dto.ServiceCallRequest
import com.resto.digital.dto.ServiceCallResponse
import com.resto.digital.security.CurrentUser
import com.resto.digital.security.RateLimitService
import com.resto.digital.service.ServiceCallService
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/api/calls")
class ServiceCallController (
    private val serviceCallService: ServiceCallService,
    private val rateLimit: RateLimitService,
    private val currentUser: CurrentUser
){
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@Valid @RequestBody body: ServiceCallRequest, request: HttpServletRequest): ServiceCallResponse {
        rateLimit.check("orders-ip", request.remoteAddr, 30, 60)   // "calls-ip" pour les appels
        return serviceCallService.create(body)
    }

    @GetMapping
    fun listPending() = serviceCallService.listPending(currentUser.restaurantId())

    @PatchMapping("/{id}/resolve")
    fun resolve (@PathVariable id: UUID) = serviceCallService.resolve(id, currentUser.restaurantId())
}