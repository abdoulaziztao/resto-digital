import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { ImageField } from '@/components/image-field'
import { useDishMutations, useImageUpload } from '../hooks'
import { dishToFormValues, toDishRequest } from '../mappers'
import { dishFormSchema, type Dish, type DishFormValues } from '../schemas'

interface DishDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categoryId: string
  /** Plat à modifier ; absent = création. */
  dish?: Dish
  /** Ordre d'affichage d'un nouveau plat (à la fin de la catégorie). */
  nextOrder: number
}

export function DishDialog({
  open,
  onOpenChange,
  categoryId,
  dish,
  nextOrder,
}: DishDialogProps) {
  const { create, update } = useDishMutations(categoryId)
  const imageUpload = useImageUpload()
  const isPending = create.isPending || update.isPending

  const form = useForm<DishFormValues>({
    resolver: zodResolver(dishFormSchema),
    defaultValues: dishToFormValues(dish),
  })

  function onSubmit(values: DishFormValues) {
    const onSuccess = () => onOpenChange(false)
    if (dish) {
      update.mutate(
        {
          id: dish.id,
          body: toDishRequest(values, categoryId, dish.displayOrder),
        },
        { onSuccess }
      )
    } else {
      create.mutate(toDishRequest(values, categoryId, nextOrder), { onSuccess })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90svh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>
            {dish ? 'Modifier le plat' : 'Nouveau plat'}
          </DialogTitle>
          <DialogDescription>
            Ce que tes clients verront en scannant le QR code.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
            className='grid gap-4'
          >
            <FormField
              control={form.control}
              name='imageUrl'
              render={({ field }) => (
                <FormItem>
                  <ImageField
                    value={field.value}
                    onChange={field.onChange}
                    upload={imageUpload.mutateAsync}
                  />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input placeholder='Poulet braisé' {...field} />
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
                      rows={2}
                      placeholder='Servi avec attiéké et oignons'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='grid gap-4 sm:grid-cols-2'>
              <FormField
                control={form.control}
                name='price'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prix (FCFA)</FormLabel>
                    <FormControl>
                      <Input
                        inputMode='numeric'
                        placeholder='2500'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='stockQty'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock (facultatif)</FormLabel>
                    <FormControl>
                      <Input
                        inputMode='numeric'
                        placeholder='Illimité'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name='available'
              render={({ field }) => (
                <FormItem className='flex items-center justify-between rounded-lg border p-3'>
                  <div className='space-y-0.5'>
                    <FormLabel>Disponible</FormLabel>
                    <FormDescription>
                      Désactive-le quand le plat est épuisé : il disparaît du
                      menu client.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
              >
                Annuler
              </Button>
              <Button type='submit' disabled={isPending}>
                {isPending && <Loader2 className='animate-spin' />}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
