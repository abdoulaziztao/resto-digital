package com.resto.digital.config

import com.resto.digital.security.StompAuthInterceptor
import com.resto.digital.security.WebSocketSessions
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Configuration
import org.springframework.messaging.simp.config.ChannelRegistration
import org.springframework.messaging.simp.config.MessageBrokerRegistry
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker
import org.springframework.web.socket.config.annotation.StompEndpointRegistry
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer
import org.springframework.web.socket.config.annotation.WebSocketTransportRegistration
import org.springframework.web.socket.CloseStatus
import org.springframework.web.socket.WebSocketSession
import org.springframework.web.socket.handler.WebSocketHandlerDecorator

@Configuration
@EnableWebSocketMessageBroker
class WebSocketConfig(
    private val stompAuthInterceptor: StompAuthInterceptor,
    private val sessions: WebSocketSessions,
    @Value("\${app.allowed-origins:http://localhost:5173,http://localhost:3000}")
    private val origins: Array<String>,
) : WebSocketMessageBrokerConfigurer {

    override fun registerStompEndpoints(registry: StompEndpointRegistry) {
        registry.addEndpoint("/ws").setAllowedOrigins(*origins)
    }

    override fun configureMessageBroker(registry: MessageBrokerRegistry) {
        registry.enableSimpleBroker("/topic")
    }

    override fun configureClientInboundChannel(registration: ChannelRegistration) {
        registration.interceptors(stompAuthInterceptor)
    }

    override fun configureWebSocketTransport(registry: WebSocketTransportRegistration) {
        registry.setMessageSizeLimit(16 * 1024)
        registry.addDecoratorFactory { handler ->
            object : WebSocketHandlerDecorator(handler) {
                override fun afterConnectionEstablished(session: WebSocketSession) {
                    sessions.attach(session)
                    super.afterConnectionEstablished(session)
                }
                override fun afterConnectionClosed(session: WebSocketSession, closeStatus: CloseStatus) {
                    sessions.detach(session.id)
                    super.afterConnectionClosed(session, closeStatus)
                }
            }
        }
    }
}