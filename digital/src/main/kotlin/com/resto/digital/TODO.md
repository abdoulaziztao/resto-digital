- [ ] WebSocket : couper aussi les connexions quand le restaurant est suspendu ou son abonnement expiré
  (aujourd'hui, `isAllowed` ne vérifie que `AppUser.active`. Le HTTP est déjà bloqué par SubscriptionFilter, mais pas les sockets déjà ouvertes.)


« passer à Flyway : générer V1__init.sql, ddl-auto=validate, flyway.enabled=true ».

