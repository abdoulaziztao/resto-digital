package com.resto.digital.config

import com.resto.digital.dto.ServiceCallEvent
import org.springframework.messaging.simp.SimpMessagingTemplate
import org.springframework.stereotype.Component
import org.springframework.transaction.event.TransactionPhase
import org.springframework.transaction.event.TransactionalEventListener

@Component

class ServiceCallEventListener (
    private val messaging: SimpMessagingTemplate
){
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    fun onOrderChanged(event: ServiceCallEvent) {
        messaging.convertAndSend(
            "/topic/restaurants/${event.restaurantId}/calls",
            event.call
        )
    }

}