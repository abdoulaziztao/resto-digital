package com.resto.digital.service

import com.resto.digital.dto.ActivateSubscriptionRequest
import com.resto.digital.dto.PlanResponse
import com.resto.digital.dto.SubscriptionStatusResponse
import com.resto.digital.entity.Subscription
import com.resto.digital.enums.AccessState
import com.resto.digital.enums.SubscriptionStatus
import com.resto.digital.exception.ConflictException
import com.resto.digital.repository.PlanRepository
import com.resto.digital.repository.RestaurantRepository
import com.resto.digital.repository.SubscriptionRepository
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.time.ZoneOffset
import java.time.temporal.ChronoUnit
import java.util.*

@Service
class SubscriptionService (
    private val planRepository: PlanRepository,
    private val restaurantRepository: RestaurantRepository,
    private val subscriptionRepository: SubscriptionRepository,
    @Value("\${app.billing.enabled:false}")
    private val billingEnabled: Boolean,
    @Value("\${app.billing.grace-days:7}")
    private val graceDays: Long
) {
    private data class Period(val sub: Subscription, val end: Instant)

    @Transactional
    fun status (restaurantId: UUID): SubscriptionStatusResponse {
        val now = Instant.now()
        val periods = subscriptionRepository.findByRestaurantId(restaurantId)
            .mapNotNull { s -> s.endsAt?.let { Period(s, it) } }

        val current = periods.filter { it.sub.startsAt <= now && now < it.end }.maxByOrNull { it.end }
        val graceEnd = periods.maxOfOrNull { it.end }?.plus(graceDays, ChronoUnit.DAYS)

        val state = when {
            !billingEnabled -> AccessState.ACTIVE
            current != null ->
                if(current.sub.status == SubscriptionStatus.TRIAL) {
                    AccessState.TRIAL
                }else{
                    AccessState.ACTIVE
                }
            graceEnd != null && now < graceEnd -> AccessState.GRACE
            else -> AccessState.EXPIRED
        }

        return SubscriptionStatusResponse(
            billingEnabled = billingEnabled,
            state = state,
            planCode = current?.sub?.plan?.code,
            endsAt = current?.end,
            graceEndsAt = graceEnd,
            daysLeft = current?.let { ChronoUnit.DAYS.between(now, it.end) },
        )
    }

    @Transactional
    fun activate(restaurantId: UUID, request: ActivateSubscriptionRequest, adminId: UUID): SubscriptionStatusResponse{
        val restaurant = restaurantRepository.findById(restaurantId)
            .orElseThrow { NoSuchElementException("Restaurant introuvable") }

        val plan = planRepository.findByCodeAndActiveTrue(request.planCode.trim().uppercase())
            ?: throw NoSuchElementException("Plan introuvable : ${request.planCode}")

        val reference = request.paymentReference.trim()
        if (subscriptionRepository.existsByPaymentReference(reference)) {
            throw ConflictException("Cette référence de paiement a déjà été utilisée")
        }

        val now = Instant.now()
        val lastEnd = subscriptionRepository.findByRestaurantId(restaurantId).mapNotNull { it.endsAt }.maxOrNull()
        val start = if (lastEnd != null && lastEnd.isAfter(now)) lastEnd else now
        val end = start.atZone(ZoneOffset.UTC).plusMonths(plan.durationMonths.toLong()).toInstant()

        subscriptionRepository.save(Subscription().apply {
            this.restaurant = restaurant
            this.plan = plan
            status = SubscriptionStatus.ACTIVE
            startsAt = start
            endsAt = end
            amountXof = plan.priceXof
            paymentReference = reference
            activatedBy = adminId
        })
        return status(restaurantId)
    }

    @Transactional(readOnly = true)
    fun plans(): List<PlanResponse> =
        planRepository.findByActiveTrueOrderByDurationMonthsAsc()
            .map { PlanResponse(it.code, it.name, it.durationMonths, it.priceXof) }
}