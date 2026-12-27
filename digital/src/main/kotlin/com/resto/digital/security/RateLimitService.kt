package com.resto.digital.security

import com.resto.digital.exception.TooManyRequestsException
import org.springframework.beans.factory.annotation.Value
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import java.util.concurrent.ConcurrentHashMap

@Component
class RateLimitService(
    @Value("\${app.rate-limit.enabled:true}") private val enabled: Boolean,
) {
    private val windows = ConcurrentHashMap<String, ArrayDeque<Long>>()

    fun check(rule: String, key: String, limit: Int, windowSeconds: Long) {
        if (!enabled) return
        val now = System.currentTimeMillis()
        val windowMs = windowSeconds * 1000
        val deque = windows.computeIfAbsent("$rule|$key") { ArrayDeque() }
        synchronized(deque) {
            while (deque.isNotEmpty() && now - deque.first() > windowMs) deque.removeFirst()
            if (deque.size >= limit) {
                val retry = (windowMs - (now - deque.first())) / 1000 + 1
                throw TooManyRequestsException("Trop de requêtes, réessayez dans $retry secondes", retry)
            }
            deque.addLast(now)
        }
    }

    @Scheduled(fixedDelay = 600_000)
    fun cleanup() {
        val now = System.currentTimeMillis()
        windows.entries.removeIf { entry ->
            val d = entry.value
            synchronized(d) { d.isEmpty() || now - d.last() > 3_600_000 }
        }
    }
}