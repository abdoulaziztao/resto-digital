package com.resto.digital.entity

import jakarta.persistence.*
import java.util.*

@Entity
@Table(name = "category")
class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null

    @Column(nullable = false)
    var name: String = ""

    var description: String? = null

    @Column(name = "display_order")
    var displayOrder: Int = 0

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    lateinit var restaurant: Restaurant

    @Column(nullable = false, columnDefinition = "boolean default false")
    var archived: Boolean = false

}