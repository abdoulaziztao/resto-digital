package com.resto.digital.service

import com.resto.digital.dto.*
import com.resto.digital.entity.Order
import com.resto.digital.entity.OrderLine
import com.resto.digital.entity.Restaurant
import com.resto.digital.entity.RestaurantTable
import com.resto.digital.enums.OrderStatus
import com.resto.digital.enums.OrderType
import com.resto.digital.exception.TooManyRequestsException
import com.resto.digital.mapper.toOrderResponse
import com.resto.digital.repository.*
import com.resto.digital.security.RateLimitService
import org.springframework.context.ApplicationEventPublisher
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDate
import java.time.ZoneId
import java.util.*

@Service
class OrderService (
    private val orderRepository: OrderRepository,
    private val dishRepository: DishRepository,
    private val tableRepository: TableRepository,
    private val restaurantRepository: RestaurantRepository,
    private val eventPublisher: ApplicationEventPublisher,
    private val orderCounterRepository: OrderCounterRepository,
    private val rateLimit: RateLimitService,
    private val guard: SubscriptionGuard
){
    @Transactional
    fun create (request: OrderRequest): OrderResponse {
    val table: RestaurantTable?
    val restaurant: Restaurant

    when (request.orderType) {
        OrderType.DINE_IN -> {
            val token = request.qrToken ?: throw IllegalArgumentException("qrToken requis pour une commande sur place")

            rateLimit.check("orders-table", token, 10, 60)

            table = tableRepository.findByQrTokenAndActiveTrue(token)
//                ?.takeIf { !it.archived }
                ?: throw NoSuchElementException("Table introuvable pour ce QR code")
            restaurant = table.restaurant
            if (orderRepository.countByTableIdAndStatus(table.id!!, OrderStatus.PENDING) >= MAX_PENDING_PER_TABLE) {
                throw TooManyRequestsException(
                    "Trop de commandes en attente pour cette table : patientez qu'elles soient prises en charge", 30
                )
            }
        }
        OrderType.TAKE_AWAY -> {
            val restaurantId = request.restaurantId
                ?: throw IllegalArgumentException("restaurantId requis pour une commande à emporter")

            require(!request.customerName.isNullOrBlank()) {
                "Le nom du client est requis pour une commande à emporter"
            }
            table = null
            restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow { NoSuchElementException("Restaurant introuvable : $restaurantId") }

            if (orderRepository.countByRestaurantIdAndOrderTypeAndStatus(
                    restaurantId, OrderType.TAKE_AWAY, OrderStatus.PENDING) >= MAX_PENDING_TAKEAWAY) {
                throw TooManyRequestsException("Trop de commandes à emporter en attente, réessayez dans un instant", 60)
            }
        }

    }

        guard.requireActive(restaurant.id!!)

        val order = Order().apply {
            this.orderType = request.orderType
            this.customerName = request.customerName
            this.restaurant = restaurant
            this.table = table
        }

        order.orderNumber = orderCounterRepository.next(
            restaurant.id!!, LocalDate.now(ZoneId.of("Africa/Ouagadougou"))
        )

        request.lines.forEach { lineRequest ->
            val dish = dishRepository.findById(lineRequest.dishId).orElseThrow { NoSuchElementException("Plat introuvable : ${lineRequest.dishId}") }

            require(!dish.archived) { "Le plat '${dish.name}' n'est plus disponible" }
            require(dish.category.restaurant.id == restaurant.id) { "Le plat '${dish.name}' est introuvable" }
            require(dish.available) { "Le plat '${dish.name}' n'est plus disponible" }

            val line = OrderLine().apply {
                this.order = order
                this.dish = dish
                quantity = lineRequest.quantity
                unitPrice = dish.price
                note = lineRequest.note
                guestName = lineRequest.guestName
            }
            order.lines.add(line)
        }

        order.totalAmount = order.lines.sumOf { it.unitPrice * it.quantity }
        val response = orderRepository.save(order).toOrderResponse()
        eventPublisher.publishEvent(OrderEvent(restaurant.id!!, response))
        return response
 }
    fun listActive(restaurantId: UUID): List<OrderResponse> {
//        val activeStatuses = listOf(OrderStatus.PENDING, OrderStatus.PREPARING, OrderStatus.READY)
        return orderRepository.findActive(restaurantId).map { it.toOrderResponse() }
    }

    @Transactional
    fun updateOrderStatus(orderId: UUID, newStatus: OrderStatus, restaurantId: UUID): OrderResponse {
        val order = findOwned(orderId, restaurantId)
        val allowed = allowedTransitions[order.status] ?: emptySet()
        check(newStatus in allowed) {
            "Impossible de passer de ${order.status} à $newStatus"
        }
        order.status = newStatus
        val response = orderRepository.save(order).toOrderResponse()
        eventPublisher.publishEvent(OrderEvent(order.restaurant.id!!, response))
        return response
    }

    @Transactional
    fun markAsPaid(orderId: UUID, restaurantId: UUID): OrderResponse {
        val order = findOwned(orderId, restaurantId)
        check(order.status != OrderStatus.CANCELLED) {
            "Impossible d'encaisser une commande annulée"
        }
        order.paid = true
        val response = orderRepository.save(order).toOrderResponse()
        eventPublisher.publishEvent(OrderEvent(order.restaurant.id!!, response))
        return response
    }

    private val allowedTransitions = mapOf(
        OrderStatus.PENDING to setOf(OrderStatus.PREPARING, OrderStatus.CANCELLED),
        OrderStatus.PREPARING to setOf(OrderStatus.READY, OrderStatus.CANCELLED),
        OrderStatus.READY to setOf(OrderStatus.SERVED),
    )

    @Transactional(readOnly = true)
    fun tracking (orderId: UUID): TrackingResponse {
        val order = orderRepository.findById(orderId)
            .orElseThrow { NoSuchElementException("Commande introuvable") }
        return TrackingResponse(
            status = order.status,
            tableNumber = order.table?.number,
            orderType =order.orderType,
            lines = order.lines.map { TrackingLine(it.dish.name, it.quantity) },
            totalAmount = order.totalAmount,
            orderNumber = order.orderNumber,
            createdAt = order.createdAt
        )

    }
    private fun findOwned(orderId: UUID, restaurantId: UUID): Order {
        val order = orderRepository.findById(orderId)
            .orElseThrow { NoSuchElementException("Commande introuvable : $orderId") }
        if (order.restaurant.id != restaurantId) {
            throw NoSuchElementException("Commande introuvable : $orderId")
        }
        return order
    }

    private companion object {
        const val MAX_PENDING_PER_TABLE = 5
        const val MAX_PENDING_TAKEAWAY = 20
    }
}