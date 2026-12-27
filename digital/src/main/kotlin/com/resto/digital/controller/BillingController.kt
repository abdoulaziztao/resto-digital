package com.resto.digital.controller

import com.resto.digital.security.CurrentUser
import com.resto.digital.service.SubscriptionService
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController

@RestController
class BillingController(
    private val subscriptionService: SubscriptionService,
    private val currentUser: CurrentUser,
) {
    @GetMapping("/api/plans")
    fun plans() = subscriptionService.plans()

    @GetMapping("/api/subscription")
    fun mySubscription() = subscriptionService.status(currentUser.restaurantId())
}