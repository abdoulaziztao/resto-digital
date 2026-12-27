import {
  BarChart3,
  ClipboardList,
  CreditCard,
  QrCode,
  UtensilsCrossed,
  Settings,
  Users,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  navGroups: [
    {
      title: 'Restaurant',
      items: [
        {
          title: 'Commandes',
          url: '/orders',
          icon: ClipboardList,
        },
        {
          title: 'Statistiques',
          url: '/stats',
          icon: BarChart3,
          roles: ['ADMIN'],
        },
        {
          title: 'Menu',
          url: '/menu',
          icon: UtensilsCrossed,
          roles: ['ADMIN'],
        },
        {
          title: 'Tables',
          url: '/tables',
          icon: QrCode,
          roles: ['ADMIN'],
        },
        {
          title: 'Équipe',
          url: '/staff',
          roles: ['ADMIN'],
          icon: Users,
        },
      ],
    },
    {
      title: 'Réglages',
      items: [
        {
          title: 'Abonnement',
          url: '/subscription',
          roles: ['ADMIN'],
          icon: CreditCard,
        },
        {
          title: 'Paramètres',
          url: '/settings',
          icon: Settings,
        },
      ],
    },
  ],
}
