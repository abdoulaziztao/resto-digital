package com.resto.digital.exception

class TooManyRequestsException(message: String, val retryAfterSeconds: Long) : RuntimeException(message)