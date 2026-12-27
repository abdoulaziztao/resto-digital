package com.resto.digital.security


import org.springframework.messaging.MessageDeliveryException
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import org.springframework.web.socket.CloseStatus
import org.springframework.web.socket.WebSocketSession
import java.io.IOException
import java.time.Instant
import java.util.*
import java.util.concurrent.ConcurrentHashMap


@Component
class WebSocketSessions(private val accessChecker: AccessChecker) {

    private val sockets = ConcurrentHashMap<String, WebSocketSession>()
    private val identities = ConcurrentHashMap<String, AuthUser>()

    fun attach(session: WebSocketSession) { sockets[session.id] = session }
    fun detach(sessionId: String) { sockets.remove(sessionId); identities.remove(sessionId) }

    fun register(sessionId: String, user: AuthUser) {
        if (identities.values.count { it.id == user.id } >= MAX_PER_USER) {
            throw MessageDeliveryException("Trop de connexions ouvertes pour ce compte")
        }
        identities[sessionId] = user
    }

    fun disconnectUser(userId: UUID) = identities.filterValues { it.id == userId }.keys.forEach(::close)
    fun disconnectRestaurant(restaurantId: UUID) =
        identities.filterValues { it.restaurantId == restaurantId }.keys.forEach(::close)

    @Scheduled(fixedDelay = 30_000)
    fun sweep() {
        val now = Instant.now()
        identities.filterValues { it.expiresAt.isBefore(now) || !accessChecker.isConnectionAllowed(it) }
            .keys.forEach(::close)
    }

    private fun close(sessionId: String) {
        try { sockets[sessionId]?.close(CloseStatus.POLICY_VIOLATION.withReason("Accès révoqué")) }
        catch (_: IOException) { }
        detach(sessionId)
    }

    private companion object { const val MAX_PER_USER = 5 }
}