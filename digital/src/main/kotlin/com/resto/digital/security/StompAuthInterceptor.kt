package com.resto.digital.security

import com.resto.digital.enums.Role
import org.springframework.messaging.Message
import org.springframework.messaging.MessageChannel
import org.springframework.messaging.MessageDeliveryException
import org.springframework.messaging.simp.stomp.StompCommand
import org.springframework.messaging.simp.stomp.StompHeaderAccessor
import org.springframework.messaging.support.ChannelInterceptor
import org.springframework.messaging.support.MessageHeaderAccessor
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.Authentication
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.stereotype.Component
import java.util.*

@Component
class StompAuthInterceptor(
    private val jwtService: JwtService,
    private val accessChecker: AccessChecker,
    private val sessions: WebSocketSessions
) : ChannelInterceptor {

    private val topicPattern = Regex("^/topic/restaurants/([0-9a-fA-F-]{36})/(orders|calls)$")

    override fun preSend(message: Message<*>, channel: MessageChannel): Message<*>? {
        val accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor::class.java)
            ?: return message

        when (accessor.command) {
            StompCommand.CONNECT -> {
                val header = accessor.getFirstNativeHeader("Authorization")
                val user = header?.takeIf { it.startsWith("Bearer ") }
                    ?.let { jwtService.parse(it.removePrefix("Bearer ").trim()) }
                    ?.takeIf { it.role == Role.ADMIN || it.role == Role.STAFF }
                    ?.takeIf { accessChecker.isConnectionAllowed(it) }
                    ?: throw MessageDeliveryException("Authentification requise")

                sessions.register(accessor.sessionId!!, user)
                accessor.user = UsernamePasswordAuthenticationToken(
                    user, null, listOf(SimpleGrantedAuthority("ROLE_${user.role.name}"))
                )
            }

            StompCommand.SUBSCRIBE -> {
                val user = (accessor.user as? Authentication)?.principal as? AuthUser
                    ?: throw MessageDeliveryException("Non authentifié")
                val match = topicPattern.matchEntire(accessor.destination ?: "")
                    ?: throw MessageDeliveryException("Canal non autorisé")
                if (UUID.fromString(match.groupValues[1]) != user.restaurantId) {
                    throw MessageDeliveryException("Canal non autorisé")
                }
            }

            StompCommand.SEND -> throw MessageDeliveryException("Envoi non autorisé")
            else -> {}
        }
        return message
    }
}