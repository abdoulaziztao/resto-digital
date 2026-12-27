package com.resto.digital.service

import com.resto.digital.enums.AccessState
import com.resto.digital.exception.RestaurantUnavailableException
import org.springframework.stereotype.Component
import java.util.*

@Component
class SubscriptionGuard (
    private val subscriptionService: SubscriptionService
){
    fun isBlocked (restaurantId: UUID): Boolean =
        subscriptionService.status(restaurantId).state == AccessState.EXPIRED

    fun requireActive (restaurantId: UUID) {
        if (isBlocked(restaurantId)) throw RestaurantUnavailableException()
    }
}