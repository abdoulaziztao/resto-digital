package com.resto.digital.mapper

import com.resto.digital.dto.OrderLineResponse
import com.resto.digital.entity.OrderLine


fun OrderLine.toOrderLineResponse() = OrderLineResponse(
    id = this.id!!,
    dishName = this.dish.name,
    quantity = this.quantity,
    unitPrice = this.unitPrice,
    note = this.note,
    guestName = this.guestName
)