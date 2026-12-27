package com.resto.digital.mapper

import com.resto.digital.dto.ServiceCallResponse
import com.resto.digital.entity.ServiceCall

fun ServiceCall.toServiceCallResponse() = ServiceCallResponse(
    id = this.id!!,
    type = this.type,
    tableNumber = this.table.number,
    resolved = this.resolved,
    createdAt = this.createdAt
)