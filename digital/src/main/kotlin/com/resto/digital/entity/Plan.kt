package com.resto.digital.entity

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.util.UUID

@Entity
@Table(name = "plan")
class Plan {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null

    @Column(nullable = false, unique = true)
    var code: String = ""

    @Column(nullable = false)
    var name: String = ""

    @Column(name = "duration_months", nullable = false)
    var durationMonths: Int = 1

    @Column(name = "price_xof", nullable = false)
    var priceXof: Int = 0

    @Column(nullable = false)
    var active: Boolean = true
}