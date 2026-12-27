import { useMe } from '@/features/auth/queries'
import { ContentSection } from '../components/content-section'
import { RestaurantForm } from './restaurant-form'
import { TakeawayCard } from './takeaway-card'

export function SettingsRestaurant() {
  const { restaurant } = useMe()
  if (!restaurant) return null

  return (
    <ContentSection
      title='Restaurant'
      desc='Ces informations sont visibles par tes clients.'
    >
      <div className='space-y-8'>
        <RestaurantForm restaurant={restaurant} />
        <TakeawayCard
          restaurantId={restaurant.id}
          restaurantName={restaurant.name}
        />
      </div>
    </ContentSection>
  )
}
