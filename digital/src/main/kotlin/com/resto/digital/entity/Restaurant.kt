package com.resto.digital.entity

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.util.UUID

@Entity
@Table(name = "restaurant")
class Restaurant {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID ? = null

    @Column(nullable = false)
    var name: String = ""

    var address: String ? = null
    var city: String ? = null
    var district: String ? = null

    @Column(columnDefinition = "TEXT")
    var description: String ? = null
    var phone: String ? = null

    @Column(columnDefinition = "TEXT")
    var logo : String? = null

    @Column(name = "cover_image", columnDefinition = "TEXT")
    var coverImage: String ? = null

    @Column(name = "referral_code", unique = true)
    var referralCode: String? = null
}