import { useForm, useWatch } from 'react-hook-form'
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
import { useTableMutations } from '../hooks'
import { buildTableNumbers, findDuplicates, nextTableNumber } from '../mappers'
import {
  addTablesFormSchema,
  type AddTablesFormValues,
  type RestaurantTable,
} from '../schemas'

interface AddTablesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  existing: RestaurantTable[]
}

export function AddTablesDialog({
  open,
  onOpenChange,
  existing,
}: AddTablesDialogProps) {
  const { createMany } = useTableMutations()

  const form = useForm<AddTablesFormValues>({
    resolver: zodResolver(addTablesFormSchema),
    defaultValues: {
      prefix: '',
      start: String(nextTableNumber(existing)),
      count: '1',
    },
  })

  const watched = useWatch({ control: form.control })
  const preview = addTablesFormSchema.safeParse(watched)
  const names = preview.success ? buildTableNumbers(preview.data) : []

  function onSubmit(values: AddTablesFormValues) {
    const numbers = buildTableNumbers(values)
    const duplicates = findDuplicates(numbers, existing)
    if (duplicates.length > 0) {
      form.setError('start', {
        message: `Existe déjà : ${duplicates.slice(0, 3).join(', ')}${duplicates.length > 3 ? '…' : ''}`,
      })
      return
    }
    createMany.mutate(numbers, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Ajouter des tables</DialogTitle>
          <DialogDescription>
            Chaque table reçoit son propre QR code, que tu pourras imprimer.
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
              name='prefix'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom de la zone (facultatif)</FormLabel>
                  <FormControl>
                    <Input placeholder='Table, Terrasse, VIP…' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='grid gap-4 sm:grid-cols-2'>
              <FormField
                control={form.control}
                name='start'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Premier numéro</FormLabel>
                    <FormControl>
                      <Input inputMode='numeric' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='count'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Combien de tables ?</FormLabel>
                    <FormControl>
                      <Input inputMode='numeric' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {names.length > 0 && (
              <FormDescription>
                Seront créées : {names.slice(0, 4).join(', ')}
                {names.length > 4 ? ` … ${names[names.length - 1]}` : ''}
              </FormDescription>
            )}
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
              >
                Annuler
              </Button>
              <Button type='submit' disabled={createMany.isPending}>
                {createMany.isPending && <Loader2 className='animate-spin' />}
                Ajouter
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
