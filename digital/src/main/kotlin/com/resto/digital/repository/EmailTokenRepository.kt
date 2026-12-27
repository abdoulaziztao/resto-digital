package com.resto.digital.repository

import com.resto.digital.entity.EmailToken
import com.resto.digital.enums.EmailTokenType
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import java.time.Instant
import java.util.*

interface EmailTokenRepository : JpaRepository<EmailToken, UUID> {
    fun findByTokenHash(hash: String): EmailToken?

    @Modifying
    @Query("delete from EmailToken t where t.user.id = :uid and t.type = :type")
    fun deleteByUserAndType(@Param("uid") uid: UUID, @Param("type") type: EmailTokenType)

    // Un seul usage : si deux requêtes arrivent en même temps, une seule obtient 1
    @Modifying
    @Query("update EmailToken t set t.usedAt = :now where t.id = :id and t.usedAt is null")
    fun markUsed(@Param("id") id: UUID, @Param("now") now: Instant): Int

    fun deleteByExpiresAtBefore(limit: Instant): Long
}