package com.resto.digital.mapper

import com.resto.digital.dto.StaffResponse
import com.resto.digital.entity.AppUser

fun AppUser.toStaffResponse() = StaffResponse(
    id = this.id!!,
    name = this.name,
    email = this.email,
    role = this.role,
    active = this.active,
    createdAt = this.createdAt,
)