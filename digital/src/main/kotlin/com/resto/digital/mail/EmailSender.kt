package com.resto.digital.mail

import com.resto.digital.dto.EmailEvent
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.mail.SimpleMailMessage
import org.springframework.mail.javamail.JavaMailSender
import org.springframework.scheduling.annotation.Async
import org.springframework.stereotype.Component
import org.springframework.transaction.event.TransactionPhase
import org.springframework.transaction.event.TransactionalEventListener


interface EmailSender { fun send(to: String, subject: String, body: String) }

// Développement : écrit le message dans la console. Ne jamais l'utiliser en production (le lien contient le jeton).
@Component
@ConditionalOnProperty(name = ["app.mail.provider"], havingValue = "console")
class ConsoleEmailSender : EmailSender {
    private val log = LoggerFactory.getLogger(javaClass)
    override fun send(to: String, subject: String, body: String) {
        log.info("EMAIL pour {} | {}\n{}", to, subject, body)
    }
}

@Component
@ConditionalOnProperty(name = ["app.mail.provider"], havingValue = "smtp")
class SmtpEmailSender(
    private val mailSender: JavaMailSender,
    @Value("\${app.mail.from}") private val from: String,
) : EmailSender {
    override fun send(to: String, subject: String, body: String) {
        val message = SimpleMailMessage().apply {
            setFrom(from); setTo(to); setSubject(subject); setText(body)
        }
        mailSender.send(message)
    }
}

@Component
class EmailEventListener(private val sender: EmailSender) {
    private val log = LoggerFactory.getLogger(javaClass)

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    fun onEmail(event: EmailEvent) {
        try { sender.send(event.to, event.subject, event.body) }
        catch (e: Exception) { log.error("Échec d'envoi d'email vers {}", event.to, e) }
    }
}