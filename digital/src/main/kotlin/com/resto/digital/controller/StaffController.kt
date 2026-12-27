package com.resto.digital.controller

import com.resto.digital.dto.CreateStaffRequest
import com.resto.digital.dto.UpdateActiveRequest
import com.resto.digital.security.CurrentUser
import com.resto.digital.service.StaffService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/api/staff")
class StaffController(
    private val staffService: StaffService,
    private val currentUser: CurrentUser,
) {
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@Valid @RequestBody request: CreateStaffRequest) = staffService.create(request, currentUser.restaurantId())

    @GetMapping
    fun list() = staffService.list(currentUser.restaurantId())

    @PatchMapping("/{id}/active")
    fun setActive(@PathVariable id: UUID, @RequestBody request: UpdateActiveRequest) =
        staffService.setActive(id, request.active, currentUser.restaurantId(), currentUser.get().id)
}