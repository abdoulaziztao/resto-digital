package com.resto.digital.config

import com.resto.digital.entity.Plan
import com.resto.digital.repository.PlanRepository
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.stereotype.Component

@Component
class PlanInitializer (
    private val planRepository: PlanRepository,
): ApplicationRunner {
    override fun run (args: ApplicationArguments) {
        if(planRepository.count() > 0) return
        save("MONTHLY", "Mensuel", 1, 15000)
        save("SEMESTER", "Semestriel", 6, 80000)
        save("YEARLY", "Annuel", 12, 150000)
    }

    private fun save(code: String, name: String, months: Int, price: Int) {
        planRepository.save(Plan().apply {
            this.code = code
            this.name = name
            durationMonths = months
            priceXof = price
        })
    }
}