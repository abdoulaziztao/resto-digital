import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { uploadImage } from '@/lib/api/upload-image'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ImageField } from '@/components/image-field'
import { type Me } from '@/features/auth/schemas'
import { useUpdateRestaurant } from '../hooks'
import { toRestaurantFormValues, toUpdateRestaurantRequest } from '../mappers'
import { restaurantFormSchema, type RestaurantFormValues } from '../schemas'

export function RestaurantForm({
  restaurant,
}: {
  restaurant: NonNullable<Me['restaurant']>
}) {
  const update = useUpdateRestaurant()
  const form = useForm<RestaurantFormValues>({
    resolver: zodResolver(restaurantFormSchema),
    defaultValues: toRestaurantFormValues(restaurant),
  })

  const field = (
    name: 'phone' | 'city' | 'district' | 'address',
    label: string,
    placeholder: string
  ) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input placeholder={placeholder} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) =>
          update.mutate(toUpdateRestaurantRequest(values), {
            // remet le formulaire « propre » avec ce qui vient d'être enregistré
            onSuccess: () => form.reset(values),
          })
        )}
        className='grid gap-4'
      >
        <FormField
          control={form.control}
          name='name'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom du restaurant</FormLabel>
              <FormControl>
                <Input placeholder='Chez Awa' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='description'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (facultatif)</FormLabel>
              <FormControl>
                <Textarea
                  rows={3}
                  placeholder='Cuisine burkinabè, grillades, jus naturels…'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className='grid gap-4 sm:grid-cols-2'>
          {field('phone', 'Téléphone', '+226 70 00 00 00')}
          {field('city', 'Ville', 'Ouagadougou')}
          {field('district', 'Quartier', 'Ouaga 2000')}
          {field('address', 'Adresse', 'Avenue Kwame Nkrumah')}
        </div>
        <div className='grid gap-4 sm:grid-cols-2'>
          <FormField
            control={form.control}
            name='logo'
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <ImageField
                    label='Logo'
                    value={field.value}
                    onChange={field.onChange}
                    upload={uploadImage}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='coverImage'
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <ImageField
                    label='Image de couverture'
                    value={field.value}
                    onChange={field.onChange}
                    upload={uploadImage}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
        <div>
          <Button disabled={update.isPending || !form.formState.isDirty}>
            {update.isPending && <Loader2 className='animate-spin' />}
            Enregistrer
          </Button>
        </div>
      </form>
    </Form>
  )
}
