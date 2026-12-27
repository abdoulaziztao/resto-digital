package com.resto.digital.entity

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.LocalDate
import java.util.UUID
import jakarta.persistence.UniqueConstraint

@Entity
@Table(
    name = "order_counter",
    uniqueConstraints = [UniqueConstraint(columnNames = ["restaurant_id", "order_date"])]
)
class OrderCounter {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null

    @Column(name = "restaurant_id", nullable = false)
    lateinit var restaurantId: UUID

    @Column(name = "order_date", nullable = false)
    lateinit var orderDate: LocalDate

    @Column(name = "last_number", nullable = false)
    var lastNumber: Int = 0
}