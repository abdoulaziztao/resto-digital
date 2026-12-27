package com.resto.digital.entity

import com.resto.digital.enums.ReferralStatus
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
import jakarta.persistence.OneToOne
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "referral")
class Referral {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "referrer_id", nullable = false)
    lateinit var referrer: Restaurant        // celui qui recommande

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "referred_id", nullable = false, unique = true)
    lateinit var referred: Restaurant        // le nouveau, parrainé une seule fois

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: ReferralStatus = ReferralStatus.PENDING

    @Column(name = "bonus_months", nullable = false)
    var bonusMonths: Int = 0

    @Column(name = "created_at", nullable = false, updatable = false)
    var createdAt: Instant = Instant.now()
}