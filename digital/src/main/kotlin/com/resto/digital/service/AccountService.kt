package com.resto.digital.service


import com.resto.digital.enums.EmailTokenType
import com.resto.digital.enums.Role
import com.resto.digital.repository.AppUserRepository
import com.resto.digital.security.RateLimitService
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

@Service
class AccountService(
    private val userRepository: AppUserRepository,
    private val passwordEncoder: PasswordEncoder,
    private val tokens: AccountTokenService,
    private val rateLimit: RateLimitService,
) {
    @Transactional
    fun verifyEmail(rawToken: String) {
        val user = tokens.consume(rawToken, EmailTokenType.VERIFY_EMAIL)
        user.emailVerified = true
        userRepository.save(user)
    }

    @Transactional
    fun resendVerification(email: String, ip: String) {
        val e = email.trim().lowercase()
        rateLimit.check("resend-ip", ip, 10, 3600)
        rateLimit.check("resend-email", e, 3, 3600)
        val user = userRepository.findByEmail(e)
        if (user != null && user.active && !user.emailVerified) tokens.sendVerification(user)
    }

    @Transactional
    fun forgotPassword(email: String, ip: String) {
        val e = email.trim().lowercase()
        rateLimit.check("forgot-ip", ip, 10, 3600)
        rateLimit.check("forgot-email", e, 3, 3600)
        val user = userRepository.findByEmail(e)
        if (user != null && user.active && user.role != Role.SUPER_ADMIN) tokens.sendReset(user)
    }

    @Transactional
    fun resetPassword(rawToken: String, newPassword: String) {
        val user = tokens.consume(rawToken, EmailTokenType.RESET_PASSWORD)
        user.passwordHash = passwordEncoder.encode(newPassword)!!
        user.passwordChangedAt = Instant.now()     // coupe les sessions ouvertes
        user.emailVerified = true                  // il contrôle bien sa boîte mail
        userRepository.save(user)
    }
}
