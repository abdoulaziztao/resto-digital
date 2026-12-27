package com.resto.digital.controller

import com.resto.digital.dto.TableRequest
import com.resto.digital.dto.TableResponse
import com.resto.digital.dto.UpdateActiveRequest
import com.resto.digital.security.CurrentUser
import com.resto.digital.service.TableService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping(value = ["/api/tables"])
class TableController (
    private val tableService: TableService,
    private val currentUser: CurrentUser
){
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create (@Valid @RequestBody request: TableRequest): TableResponse {
        return tableService.create(request, currentUser.restaurantId())
    }

    @GetMapping
    fun listByRestaurant(@RequestParam restaurantId: UUID): List<TableResponse> {
        return tableService.listByRestaurant(currentUser.restaurantId())
    }

    @GetMapping("/qr/{qrToken}")
    fun findByQrToken(@PathVariable qrToken: String): TableResponse {
        return tableService.findByQrTokenAndActiveTrue(qrToken)
    }

    @PatchMapping("/{id}/active")
    fun setActive(@PathVariable id: UUID, @RequestBody request: UpdateActiveRequest) =
        tableService.setActive(id, request.active, currentUser.restaurantId())

    @PostMapping("/{id}/regenerate-qr")
    fun regenerateQr(@PathVariable id: UUID) =
        tableService.regenerateQr(id, currentUser.restaurantId())

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: UUID) = tableService.delete(id, currentUser.restaurantId())


}
