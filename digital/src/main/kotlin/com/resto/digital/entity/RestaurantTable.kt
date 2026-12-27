package com.resto.digital.entity

import com.resto.digital.enums.TableStatus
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
import jakarta.persistence.UniqueConstraint
import java.util.UUID

@Entity
@Table(name = "restaurant_table", uniqueConstraints = [UniqueConstraint(columnNames = ["restaurant_id", "number"])])
class RestaurantTable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null
    @Column(nullable = false)
    var number: String = ""
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: TableStatus = TableStatus.FREE
    @Column(name = "qr_token", nullable = false, unique = true)
    var qrToken: String = ""
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    lateinit var restaurant: Restaurant

    @Column(nullable = false, columnDefinition = "boolean default true")
    var active: Boolean = true
}