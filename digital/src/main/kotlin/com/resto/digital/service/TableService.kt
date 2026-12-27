package com.resto.digital.service

import com.resto.digital.dto.TableRequest
import com.resto.digital.dto.TableResponse
import com.resto.digital.entity.RestaurantTable
import com.resto.digital.enums.TableStatus
import com.resto.digital.mapper.toTableResponse
import com.resto.digital.repository.OrderRepository
import com.resto.digital.repository.RestaurantRepository
import com.resto.digital.repository.TableRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
class TableService (
    private val tableRepository: TableRepository,
    private val restaurantRepository: RestaurantRepository,
    private val orderRepository: OrderRepository,
){
    fun create(request: TableRequest, restaurantId: UUID): TableResponse {
        val restaurant = restaurantRepository.findById(restaurantId).orElseThrow{ NoSuchElementException("Restaurant introuvable avec l'ID : $restaurantId")  }
        val qrToken = UUID.randomUUID().toString()

        val table = RestaurantTable().apply {
            number = request.number
            this.restaurant = restaurant
            this.qrToken = qrToken
            status = TableStatus.FREE
        }
        val saved = tableRepository.save(table)
        return saved.toTableResponse()

    }

     fun listByRestaurant(restaurantId: UUID): List<TableResponse> {
        return tableRepository.findByRestaurantIdOrderByNumberAsc(restaurantId).
                map { it.toTableResponse() }
    }

     fun findByQrTokenAndActiveTrue(qrToken: String): TableResponse {
        val table =  tableRepository.findByQrTokenAndActiveTrue(qrToken)?: throw NoSuchElementException("Table introuvable pour ce QR code")
        return table.toTableResponse()
    }


    @Transactional
    fun setActive(id: UUID, active: Boolean, restaurantId: UUID): TableResponse {
        val table = getOwnedTable(id, restaurantId)
        table.active = active
        return tableRepository.save(table).toTableResponse()
    }

    @Transactional
    fun regenerateQr(id: UUID, restaurantId: UUID): TableResponse {
        val table = getOwnedTable(id, restaurantId)
        table.qrToken = UUID.randomUUID().toString()
        return tableRepository.save(table).toTableResponse()
    }

    @Transactional
    fun delete(id: UUID, restaurantId: UUID) {
        val table = getOwnedTable(id, restaurantId)
        if (orderRepository.existsByTableId(table.id!!)) {
            throw IllegalStateException("Cette table a déjà des commandes : désactivez-la plutôt que de la supprimer")
        }
        tableRepository.delete(table)
    }

    private fun getOwnedTable(id: UUID, restaurantId: UUID): RestaurantTable {
        val table = tableRepository.findById(id)
            .orElseThrow { NoSuchElementException("Table introuvable") }
        if (table.restaurant.id != restaurantId) {
            throw NoSuchElementException("Table introuvable")
        }
        return table
    }
}