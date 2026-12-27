package com.resto.digital.service

import com.resto.digital.dto.*
import com.resto.digital.enums.Role
import com.resto.digital.exception.EmailNotVerifiedException
import com.resto.digital.exception.InvalidCredentialsException
import com.resto.digital.repository.AppUserRepository
import com.resto.digital.security.JwtService
import com.resto.digital.security.LoginAttemptService
import jakarta.transaction.Transactional
import org.springframework.beans.factory.annotation.Value
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import java.time.Instant
import java.util.*

@Service
class AuthService (
    private val userRepository: AppUserRepository,
    private val passwordEncoder: PasswordEncoder,
    private val attempts: LoginAttemptService,
    private val jwtService: JwtService,
    @Value("\${app.email-verification.required:true}")
    private val verificationRequired: Boolean,

    ){

    fun login(request: LoginRequest, ip: String): LoginResponse {
        val email = request.email.trim().lowercase()
        val key = attempts.key("login", ip, email)
        attempts.checkNotLocked(key)

        val user = userRepository.findByEmail(request.email.trim().lowercase())
        if(user == null || !user.active || user.role == Role.SUPER_ADMIN
            || !passwordEncoder.matches(request.password, user.passwordHash)
            ) {
            attempts.recordFailure(key)
            throw InvalidCredentialsException()
        }
        attempts.reset(key)

        if (verificationRequired && !user.emailVerified) {
            throw EmailNotVerifiedException()
        }

        return LoginResponse(
            jwtService.generate(user),
            user.role,
            user.restaurant?.id,
            user.name
        )
    }

    @Transactional
    fun changePassword(userId: UUID, request: ChangePasswordRequest): Map<String, String> {
        val user = userRepository.findById(userId)
            .orElseThrow { NoSuchElementException("Utilisateur introuvable") }
        require(passwordEncoder.matches(request.currentPassword, user.passwordHash)) {
            "Le mot de passe actuel est incorrect"
        }
        require(!passwordEncoder.matches(request.newPassword, user.passwordHash)) {
            "Le nouveau mot de passe doit être différent de l'ancien"
        }

        user.passwordHash = passwordEncoder.encode(request.newPassword)!!
        user.passwordChangedAt = Instant.now() // <-- Invalide les anciens jetons
        userRepository.save(user)

        return mapOf("token" to jwtService.generate(user)) // <-- Renvoie le nouveau jeton
    }

    fun platformLogin(request: PlatformLoginRequest, ip: String): PlatformLoginResponse {
        val email = request.email.trim().lowercase()
        val key = attempts.key("platform", ip, email)
        attempts.checkNotLocked(key)

        val user = userRepository.findByEmail(email)
        val codeHash = user?.accessCodeHash

        if (user == null
            || codeHash == null
            || !user.active
            || user.role != Role.SUPER_ADMIN
            || !passwordEncoder.matches(request.password, user.passwordHash)
            || !passwordEncoder.matches(request.code, codeHash)
        ) {
            attempts.recordFailure(key)
            throw InvalidCredentialsException()
        }
        attempts.reset(key)

        return PlatformLoginResponse(
            token = jwtService.generate(user),
            role = user.role,
            name = user.name
        )
    }
}