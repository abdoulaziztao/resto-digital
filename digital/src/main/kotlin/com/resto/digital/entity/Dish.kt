package com.resto.digital.entity

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import java.util.UUID

@Entity
@Table(name = "dish")
class Dish {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null

    @Column(nullable = false)
    var name: String = ""

    @Column(nullable = false)
    var price: Int = 0

    var description: String? = null

    @Column(nullable = false)
    var available: Boolean = true

    @Column(name = "display_order")
    var displayOrder: Int = 0

    @Column(name = "stock_qty")
    var stockQty: Int? = null

    @Column(name = "image_url", columnDefinition = "TEXT")
    var imageUrl: String? = null

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    lateinit var category: Category

    @Column(nullable = false, columnDefinition = "boolean default false")
    var archived: Boolean = false
}