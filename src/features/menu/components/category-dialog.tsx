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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useCategoryMutations } from '../hooks'
import { categoryToFormValues, toCategoryRequest } from '../mappers'
import {
  categoryFormSchema,
  type Category,
  type CategoryFormValues,
} from '../schemas'

interface CategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Catégorie à modifier ; absente = création. */
  category?: Category
  /** Ordre d'affichage d'une nouvelle catégorie (à la fin de la liste). */
  nextOrder: number
  onSaved?: (category: Category) => void
}

export function CategoryDialog({
  open,
  onOpenChange,
  category,
  nextOrder,
  onSaved,
}: CategoryDialogProps) {
  const { create, update } = useCategoryMutations()
  const isPending = create.isPending || update.isPending

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: categoryToFormValues(category),
  })

  function onSubmit(values: CategoryFormValues) {
    const onSuccess = (saved: Category) => {
      onOpenChange(false)
      onSaved?.(saved)
    }
    if (category) {
      update.mutate(
        {
          id: category.id,
          body: toCategoryRequest(values, category.displayOrder),
        },
        { onSuccess }
      )
    } else {
      create.mutate(toCategoryRequest(values, nextOrder), { onSuccess })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            {category ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
          </DialogTitle>
          <DialogDescription>
            Par exemple : Plats, Grillades, Boissons, Desserts.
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
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input autoFocus placeholder='Grillades' {...field} />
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
                    <Input
                      placeholder='Braisés au charbon de bois'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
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
