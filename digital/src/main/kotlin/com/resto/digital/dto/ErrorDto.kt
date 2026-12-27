package com.resto.digital.dto

import java.time.Instant

data class ErrorResponse(
    val timestamp: Instant = Instant.now(),
    val status: Int,
    val message: String,
    val code: String? = null
)
