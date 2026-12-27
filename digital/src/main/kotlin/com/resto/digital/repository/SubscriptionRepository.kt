package com.resto.digital.repository

import com.resto.digital.entity.Subscription
import org.springframework.data.jpa.repository.JpaRepository
import java.util.*

interface SubscriptionRepository : JpaRepository<Subscription, UUID> {
    fun findByRestaurantId(restaurantId: UUID): List<Subscription>
    fun existsByPaymentReference(paymentReference: String): Boolean
}