package com.resto.digital.service

import com.resto.digital.dto.EmailEvent
import com.resto.digital.entity.AppUser
import com.resto.digital.entity.EmailToken
import com.resto.digital.enums.EmailTokenType
import com.resto.digital.repository.EmailTokenRepository
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.ApplicationEventPublisher
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Duration
import java.time.Instant
import java.time.temporal.ChronoUnit
import java.util.*

@Service
class AccountTokenService(
    private val tokenRepository: EmailTokenRepository,
    private val events: ApplicationEventPublisher,
    @Value("\${app.frontend-url:http://localhost:5173}") private val frontendUrl: String,
) {
    private val random = SecureRandom()

    private fun hash(raw: String): String =
        MessageDigest.getInstance("SHA-256").digest(raw.toByteArray())
            .joinToString("") { "%02x".format(it) }

    private fun issue(user: AppUser, type: EmailTokenType, validFor: Duration): String {
        tokenRepository.deleteByUserAndType(user.id!!, type)      // un nouveau lien annule l'ancien
        val bytes = ByteArray(32).also { random.nextBytes(it) }
        val raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
        tokenRepository.save(EmailToken().apply {
            this.user = user; this.type = type
            tokenHash = hash(raw); expiresAt = Instant.now().plus(validFor)
        })
        return raw
    }

    fun consume(raw: String, type: EmailTokenType): AppUser {
        val token = tokenRepository.findByTokenHash(hash(raw.trim()))
        val valid = token != null && token.type == type && token.usedAt == null &&
                token.expiresAt.isAfter(Instant.now())
        if (!valid || tokenRepository.markUsed(token!!.id!!, Instant.now()) == 0) {
            throw IllegalArgumentException("Lien invalide ou expiré")
        }
        return token.user
    }

    fun sendVerification(user: AppUser) {
        val raw = issue(user, EmailTokenType.VERIFY_EMAIL, Duration.ofHours(24))
        events.publishEvent(
            EmailEvent(
                user.email, "Confirmez votre adresse email",
                "Bonjour ${user.name},\n\nConfirmez votre adresse en ouvrant ce lien (valable 24 heures) :\n" +
                        "$frontendUrl/verify-email?token=$raw\n\nSi vous n'êtes pas à l'origine de cette inscription, ignorez ce message."
            )
        )
    }

    fun sendReset(user: AppUser) {
        val raw = issue(user, EmailTokenType.RESET_PASSWORD, Duration.ofHours(1))
        events.publishEvent(
            EmailEvent(
                user.email, "Réinitialisation de votre mot de passe",
                "Bonjour ${user.name},\n\nChoisissez un nouveau mot de passe avec ce lien (valable 1 heure) :\n" +
                        "$frontendUrl/reset-password?token=$raw\n\nSi vous n'avez rien demandé, ignorez ce message : votre mot de passe reste inchangé."
            )
        )
    }

    @Transactional
    @Scheduled(cron = "0 0 3 * * *")
    fun purge() { tokenRepository.deleteByExpiresAtBefore(Instant.now().minus(7, ChronoUnit.DAYS)) }
}