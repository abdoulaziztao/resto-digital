package com.resto.digital.config

import com.resto.digital.dto.RegisterRequest
import com.resto.digital.entity.Category
import com.resto.digital.entity.Dish
import com.resto.digital.entity.RestaurantTable
import com.resto.digital.repository.AppUserRepository
import com.resto.digital.repository.CategoryRepository
import com.resto.digital.repository.DishRepository
import com.resto.digital.repository.TableRepository
import com.resto.digital.service.RegistrationService
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional

@Component
@ConditionalOnProperty(name = ["app.demo-seed.enabled"], havingValue = "true")
class DemoDataSeeder(
    private val registrationService: RegistrationService,
    private val userRepository: AppUserRepository,
    private val categoryRepository: CategoryRepository,
    private val dishRepository: DishRepository,
    private val tableRepository: TableRepository,
    @Value($$"${app.demo-seed.email:demo@restodigital.com}") private val email: String,
    @Value($$"${app.demo-seed.password:Demo1234!}") private val password: String,
) : ApplicationRunner {

    @Transactional
    override fun run(args: ApplicationArguments) {
        if (userRepository.findByEmail(email) != null) return   // déjà créé

        registrationService.register(
            RegisterRequest(
                restaurantName = "Resto Démo", ownerName = "Compte Démo",
                email = email, password = password, city = "Ouagadougou", address = "Pissy", phone = "0022675146191",
            )
        )
        val restaurant = userRepository.findByEmail(email)!!.restaurant!!

        fun category(name: String, order: Int) = categoryRepository.save(Category().apply {
            this.name = name; displayOrder = order; this.restaurant = restaurant
        })
        fun dishes(cat: Category, items: List<Pair<String, Int>>) =
            items.forEachIndexed { i, (n, p) ->
                dishRepository.save(Dish().apply { name = n; price = p; displayOrder = i; category = cat })
            }

        dishes(category("Entrées", 1), listOf("Salade composée" to 1000, "Brochettes de bœuf" to 1500))
        dishes(category("Plats", 2), listOf(
            "Riz gras" to 1300, "Tô sauce arachide" to 1000, "Poulet braisé" to 2500,
            "Poisson braisé" to 3000, "Attiéké poisson" to 2000,
        ))
        dishes(category("Boissons", 3), listOf("Bissap" to 500, "Zoom-koom" to 500, "Eau minérale" to 300))
        dishes(category("Desserts", 4), listOf("Salade de fruits" to 800, "Beignets" to 500))

        (1..5).forEach { n ->
            tableRepository.save(RestaurantTable().apply {
                number = n.toString(); qrToken = "demo-table-$n"; this.restaurant = restaurant
            })
        }
    }
}