package com.resto.digital.controller

import com.resto.digital.dto.CategoryRequest
import com.resto.digital.dto.CategoryResponse
import com.resto.digital.security.CurrentUser
import com.resto.digital.service.CategoryService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("api/categories")
class CategoryController (
    private val categoryService: CategoryService,
    private val currentUser: CurrentUser
)
{
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create (@Valid @RequestBody request: CategoryRequest) : CategoryResponse {
        return categoryService.create(request, currentUser.restaurantId())
    }

    @GetMapping
    fun getByRestaurantId() =  categoryService.getByRestaurantId(currentUser.restaurantId())

    @PutMapping("/{id}")
    fun update(@PathVariable id: UUID, @Valid @RequestBody request: CategoryRequest) =
        categoryService.update(id, request, currentUser.restaurantId())

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun archive(@PathVariable id: UUID) =
        categoryService.archive(id, currentUser.restaurantId())

}