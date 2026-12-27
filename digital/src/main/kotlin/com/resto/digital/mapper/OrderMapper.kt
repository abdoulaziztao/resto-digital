package com.resto.digital.mapper

import com.resto.digital.dto.OrderResponse
import com.resto.digital.entity.Order


fun Order.toOrderResponse(): OrderResponse = OrderResponse(
    id = this.id!!,
    orderType = this.orderType,
    orderStatus = this.status,
    tableNumber = this.table?.number,
    customerName = this.customerName,
    totalAmount = this.totalAmount,
    paid = this.paid,
    createdAt = this.createdAt,
    orderNumber = this.orderNumber,
    lines = this.lines.map { it.toOrderLineResponse() }
)