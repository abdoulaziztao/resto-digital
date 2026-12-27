package com.resto.digital.service

import com.resto.digital.dto.ServiceCallEvent
import com.resto.digital.dto.ServiceCallRequest
import com.resto.digital.dto.ServiceCallResponse
import com.resto.digital.entity.ServiceCall
import com.resto.digital.mapper.toServiceCallResponse
import com.resto.digital.repository.ServiceCallRepository
import com.resto.digital.repository.TableRepository
import com.resto.digital.security.RateLimitService
import org.springframework.context.ApplicationEventPublisher
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
class ServiceCallService (
    private val serviceCallRepository: ServiceCallRepository,
    private val tableRepository: TableRepository,
    private val eventPublisher: ApplicationEventPublisher,
    private val rateLimit: RateLimitService,
    private val guard: SubscriptionGuard
){
    @Transactional
    fun create(request: ServiceCallRequest): ServiceCallResponse {
        rateLimit.check("calls-table", request.qrToken, 10, 60)

        val table = tableRepository.findByQrTokenAndActiveTrue(request.qrToken)
            ?: throw NoSuchElementException("Table introuvable pour ce QR code")

        val restaurant = table.restaurant
        guard.requireActive(restaurant.id!!)
        val existing = serviceCallRepository.findByTableIdAndTypeAndResolvedFalse(table.id!!, request.type)
        if (existing != null) return existing.toServiceCallResponse()

        val call = ServiceCall().apply {
            type = request.type
            this.restaurant = table.restaurant
            this.table = table
        }

        val response = serviceCallRepository.save(call).toServiceCallResponse()
        eventPublisher.publishEvent(ServiceCallEvent(table.restaurant.id!!, response))
        return response
    }

        @Transactional(readOnly = true)
        fun listPending(restaurantId: UUID): List<ServiceCallResponse> {
            return serviceCallRepository.findByRestaurantIdAndResolvedFalseOrderByCreatedAtAsc(restaurantId).map { it.toServiceCallResponse() }
        }

    @Transactional
    fun resolve(callId: UUID, restaurantId: UUID): ServiceCallResponse {
        val call = serviceCallRepository.findById(callId).orElseThrow { NoSuchElementException("Appel introuvable : $callId") }
        if (call.restaurant.id != restaurantId) {
            throw NoSuchElementException("Appel introuvable : $callId")
        }

        call.resolved = true
        val response = serviceCallRepository.save(call).toServiceCallResponse()
        eventPublisher.publishEvent(ServiceCallEvent(call.restaurant.id!!,response))
        return response
    }
}