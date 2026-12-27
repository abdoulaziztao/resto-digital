package com.resto.digital.security

import com.resto.digital.exception.TooManyRequestsException
import org.springframework.beans.factory.annotation.Value
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import java.util.concurrent.ConcurrentHashMap

@Component
class LoginAttemptService(
    @Value("\${app.rate-limit.enabled:true}") private val enabled: Boolean,
) {
    private class Entry { var failures = 0; var lockedUntil = 0L; var lastFailure = 0L }

    private val entries = ConcurrentHashMap<String, Entry>()
    private val maxFailures = 5
    private val lockMillis = 15 * 60 * 1000L

    fun key(scope: String, ip: String, email: String) = "$scope|$ip|${email.trim().lowercase()}"

    fun checkNotLocked(key: String) {
        if (!enabled) return
        val entry = entries[key] ?: return
        synchronized(entry) {
            val remaining = entry.lockedUntil - System.currentTimeMillis()
            if (remaining > 0) {
                throw TooManyRequestsException(
                    "Trop de tentatives, réessayez dans ${remaining / 60000 + 1} minutes",
                    remaining / 1000 + 1,
                )
            }
        }
    }

    fun recordFailure(key: String) {
        if (!enabled) return
        val entry = entries.computeIfAbsent(key) { Entry() }
        synchronized(entry) {
            val now = System.currentTimeMillis()
            entry.lastFailure = now
            entry.failures++
            if (entry.failures >= maxFailures) {
                entry.lockedUntil = now + lockMillis
                entry.failures = 0
            }
        }
    }

    fun reset(key: String) { entries.remove(key) }

    @Scheduled(fixedDelay = 600_000)
    fun cleanup() {
        val now = System.currentTimeMillis()
        entries.entries.removeIf { item ->
            val e = item.value
            synchronized(e) { e.lockedUntil < now && now - e.lastFailure > 3_600_000 }
        }
    }
}