package com.resto.digital.service

import com.resto.digital.dto.RegisterRequest
import com.resto.digital.dto.RegisterResponse
import com.resto.digital.entity.AppUser
import com.resto.digital.entity.Restaurant
import com.resto.digital.entity.Subscription
import com.resto.digital.enums.Role
import com.resto.digital.enums.SubscriptionStatus
import com.resto.digital.exception.ConflictException
import com.resto.digital.repository.AppUserRepository
import com.resto.digital.repository.RestaurantRepository
import com.resto.digital.repository.SubscriptionRepository
import org.springframework.beans.factory.annotation.Value
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.temporal.ChronoUnit

@Service
class RegistrationService (
    private val restaurantRepository: RestaurantRepository,
    private val userRepository: AppUserRepository,
    private val subscriptionRepository: SubscriptionRepository,
    private val passwordEncoder: PasswordEncoder,
    @Value("\${app.trial-days:30}") private val trialDays: Long,
    @Value("\${app.email-verification.required:true}")
    private val verificationRequired: Boolean,
    private val accountTokens: AccountTokenService,
    ) {
    @Transactional
    fun register(request: RegisterRequest): RegisterResponse {
        val email = request.email.trim().lowercase()
        if (userRepository.findByEmail(email) != null) {
            throw ConflictException("Un compte existe déjà avec cet email")
        }

        val restaurant = Restaurant().apply {
            name = request.restaurantName.trim()
            phone = request.phone
            city = request.city
            address = request.address
        }
        restaurantRepository.save(restaurant)


        val owner = AppUser().apply {
            name = request.ownerName.trim()
            this.email = email
            passwordHash = passwordEncoder.encode(request.password)!!
            role = Role.ADMIN
            this.restaurant = restaurant
            emailVerified = !verificationRequired
        }

        userRepository.save(owner)

        if (verificationRequired) {
            accountTokens.sendVerification(owner)
        }

        val trialEnd = Instant.now().plus(trialDays, ChronoUnit.DAYS)
        val subscription = Subscription().apply {
            this.restaurant = restaurant
            status = SubscriptionStatus.TRIAL
            endsAt = trialEnd
        }
        subscriptionRepository.save(subscription)

        return RegisterResponse(
            restaurant.id!!,
            owner.id!!,
            owner.email,
            owner.role, trialEnd,
            verificationRequired = verificationRequired

        )
    }
}