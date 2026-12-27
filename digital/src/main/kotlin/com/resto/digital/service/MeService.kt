package com.resto.digital.service

import com.resto.digital.dto.MeResponse
import com.resto.digital.mapper.toMyResaurantResponse
import com.resto.digital.repository.AppUserRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
class MeService (
    private val userRepository: AppUserRepository,
    private val subscriptionService: SubscriptionService,
) {
    @Transactional(readOnly = true)
    fun me(userId: UUID): MeResponse {
        val user = userRepository.findById(userId).orElseThrow { NoSuchElementException("Utilisateur introuvable") }
        val restaurant = user.restaurant
        return MeResponse(
            id = user.id!!,
            name = user.name,
            email = user.email,
            role = user.role,
            restaurant = restaurant?.toMyResaurantResponse(),
            subscription = restaurant?.let { subscriptionService.status(it.id!!) }
        )
    }
}