package com.resto.digital.dto

data class EmailEvent(
    val to: String,
    val subject: String,
    val body: String
)
