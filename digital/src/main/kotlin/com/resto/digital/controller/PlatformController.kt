package com.resto.digital.controller

import com.resto.digital.dto.ActivateSubscriptionRequest
import com.resto.digital.security.CurrentUser
import com.resto.digital.service.SubscriptionService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
class PlatformController (
    private val subscriptionService: SubscriptionService,
    private val currentUser: CurrentUser
){
    @PostMapping("/restaurants/{id}/subscription")
    @ResponseStatus(HttpStatus.CREATED)
    fun activate(@PathVariable id: UUID, @Valid @RequestBody request: ActivateSubscriptionRequest) =
        subscriptionService.activate(id, request, currentUser.get().id)
}