package com.resto.digital.service

import com.resto.digital.dto.CreateStaffRequest
import com.resto.digital.dto.StaffResponse
import com.resto.digital.entity.AppUser
import com.resto.digital.enums.Role
import com.resto.digital.exception.ConflictException
import com.resto.digital.mapper.toStaffResponse
import com.resto.digital.repository.AppUserRepository
import com.resto.digital.repository.RestaurantRepository
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
class StaffService(
    private val userRepository: AppUserRepository,
    private val restaurantRepository: RestaurantRepository,
    private val passwordEncoder: PasswordEncoder,
) {
    @Transactional
    fun create(request: CreateStaffRequest, restaurantId: UUID): StaffResponse {
        val email = request.email.trim().lowercase()
        if (userRepository.findByEmail(email) != null) {
            throw ConflictException("Un compte existe déjà avec cet email")
        }
        val restaurant = restaurantRepository.findById(restaurantId)
            .orElseThrow { NoSuchElementException("Restaurant introuvable") }

        val staff = AppUser().apply {
            name = request.name.trim()
            this.email = email
            passwordHash = passwordEncoder.encode(request.password)!!
            role = Role.STAFF
            this.restaurant = restaurant
        }
        return userRepository.save(staff).toStaffResponse()
    }

    @Transactional(readOnly = true)
    fun list(restaurantId: UUID): List<StaffResponse> =
        userRepository.findByRestaurantIdOrderByCreatedAtAsc(restaurantId).map { it.toStaffResponse() }

    @Transactional
    fun setActive(userId: UUID, active: Boolean, restaurantId: UUID, currentUserId: UUID): StaffResponse {
        val target = userRepository.findById(userId)
            .orElseThrow { NoSuchElementException("Employé introuvable") }
        if (target.restaurant?.id != restaurantId) throw NoSuchElementException("Employé introuvable")

        check(target.id != currentUserId) { "Vous ne pouvez pas modifier votre propre compte" }
        check(target.role == Role.STAFF) { "Seuls les employés peuvent être activés ou désactivés" }

        target.active = active
        return userRepository.save(target).toStaffResponse()
    }
}