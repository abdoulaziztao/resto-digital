import { useEffect } from 'react'
import { CartProvider } from '../cart/cart-provider'
import { useCart } from '../cart/use-cart'
import { useClientMenu } from '../hooks'
import { type OrderContext } from '../schemas'
import { CartSheet } from './cart-sheet'
import { ClientShell } from './client-shell'
import { ClientError, ClientLoading } from './client-state'
import { MenuList } from './menu-list'

/** Menu + panier pour un contexte de commande déjà résolu (table scannée ou à emporter). */
export function OrderFlow({ context }: { context: OrderContext }) {
  return (
    <CartProvider restaurantId={context.restaurantId}>
      <OrderFlowContent context={context} />
    </CartProvider>
  )
}

function OrderFlowContent({ context }: { context: OrderContext }) {
  const menu = useClientMenu(context.restaurantId)
  const { sync } = useCart()

  // Un panier gardé d'hier peut contenir un plat devenu indisponible : on l'aligne sur le menu actuel
  useEffect(() => {
    if (!menu.data) return
    const dishes = new Map(
      menu.data.categories.flatMap((category) =>
        category.dish.map(
          (dish) => [dish.id, { name: dish.name, price: dish.price }] as const
        )
      )
    )
    sync(dishes)
  }, [menu.data, sync])

  if (menu.isPending) return <ClientLoading label='Chargement du menu…' />
  if (menu.isError)
    return (
      <ClientError error={menu.error} onRetry={() => void menu.refetch()} />
    )

  return (
    <ClientShell
      title={menu.data.restaurantName}
      subtitle={
        context.mode === 'table' ? `Table ${context.tableNumber}` : 'À emporter'
      }
      intro={
        context.mode === 'table'
          ? 'Choisissez vos plats, nous les apportons à votre table. Vous payez au restaurant.'
          : 'Commandez maintenant et venez récupérer votre commande. Vous payez au restaurant.'
      }
    >
      <MenuList menu={menu.data} />
      <CartSheet scanned={context} />
    </ClientShell>
  )
}
