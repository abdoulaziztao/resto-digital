package com.resto.digital.config

import com.resto.digital.dto.OrderEvent
import org.springframework.messaging.simp.SimpMessagingTemplate
import org.springframework.stereotype.Component
import org.springframework.transaction.event.TransactionPhase
import org.springframework.transaction.event.TransactionalEventListener

@Component
class OrderEventListener(private val messaging: SimpMessagingTemplate) {

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    fun onOrderChanged(event: OrderEvent) {
        messaging.convertAndSend(
            "/topic/restaurants/${event.restaurantId}/orders",
            event.order
        )
    }
}