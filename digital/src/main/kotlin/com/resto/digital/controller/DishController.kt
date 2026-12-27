package com.resto.digital.controller

import com.resto.digital.dto.DishRequest
import com.resto.digital.dto.DishResponse
import com.resto.digital.dto.UpdateAvailabilityRequest
import com.resto.digital.security.CurrentUser
import com.resto.digital.service.DishService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("api/dishes")
class DishController (
    private val dishService: DishService,
    private val currentUser: CurrentUser
){
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@Valid @RequestBody request: DishRequest): DishResponse {
        return dishService.create(request, currentUser.restaurantId())
    }


    @GetMapping
    fun getByCategory(@RequestParam categoryId: UUID): List<DishResponse> {
        return dishService.getByCategory(categoryId, currentUser.restaurantId())
    }

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @Valid @RequestBody request: DishRequest) =
        dishService.update(id, request, currentUser.restaurantId())

    @PatchMapping("/{id}/available")
    fun setavailable(@PathVariable id: UUID, @RequestBody request: UpdateAvailabilityRequest) =
        dishService.setAvailable(id, request.available, currentUser.restaurantId())

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun archive(@PathVariable id: UUID) =
        dishService.archive(id, currentUser.restaurantId())
}