package com.resto.digital.entity

import com.resto.digital.enums.SubscriptionStatus
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.FetchType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "subscription")
class Subscription {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    lateinit var restaurant: Restaurant

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "plan_id")
    var plan: Plan? = null           // vide pendant l'essai gratuit

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: SubscriptionStatus = SubscriptionStatus.TRIAL

    @Column(name = "starts_at", nullable = false)
    var startsAt: Instant = Instant.now()

    @Column(name = "ends_at")
    var endsAt: Instant? = null

    @Column(name = "amount_xof")
    var amountXof: Int? = null            // prix payé au moment de l'activation (les plans peuvent changer)

    @Column(name = "payment_reference", unique = true)
    var paymentReference: String? = null

    @Column(name = "activated_by")
    var activatedBy: UUID? = null

}