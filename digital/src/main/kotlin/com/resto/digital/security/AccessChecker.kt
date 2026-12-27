package com.resto.digital.security

import com.resto.digital.enums.Role
import com.resto.digital.repository.AppUserRepository
import com.resto.digital.service.SubscriptionGuard
import org.springframework.stereotype.Component
import java.time.temporal.ChronoUnit

@Component
class AccessChecker(
    private val userRepository: AppUserRepository,
    private val subscriptionGuard: SubscriptionGuard,
) {
    /** Le compte existe, il est actif, son restaurant n'est pas suspendu, et le mot de passe n'a pas changé depuis l'émission du jeton. */
    fun isValid(user: AuthUser): Boolean {
        if (!userRepository.isAllowed(user.id)) return false
        val changedAt = userRepository.passwordChangedAt(user.id)
        return changedAt == null || !user.issuedAt.isBefore(changedAt.truncatedTo(ChronoUnit.SECONDS))
    }

    /** Pour le WebSocket, un abonnement expiré coupe aussi la connexion. */
    fun isConnectionAllowed(user: AuthUser): Boolean =
        isValid(user) &&
                (user.role == Role.SUPER_ADMIN || user.restaurantId == null || !subscriptionGuard.isBlocked(user.restaurantId))
}