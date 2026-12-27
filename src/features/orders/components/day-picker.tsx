import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { dayLabel, isFuture, shiftDay, todayKey } from '../history-date'

interface DayPickerProps {
  day: string
  onChange: (day: string) => void
}

/** Jour précédent / suivant, calendrier du système et retour à aujourd'hui. Jamais dans le futur. */
export function DayPicker({ day, onChange }: DayPickerProps) {
  const today = todayKey()
  const next = shiftDay(day, 1)

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Button
        variant='outline'
        size='icon'
        className='size-11 pointer-coarse:size-12'
        aria-label='Jour précédent'
        onClick={() => onChange(shiftDay(day, -1))}
      >
        <ChevronLeft />
      </Button>
      <Input
        type='date'
        aria-label='Choisir un jour'
        value={day}
        max={today}
        className='w-44'
        onChange={(event) => {
          const value = event.target.value
          // Le champ peut être vidé le temps de la saisie : on garde le jour courant
          if (value && !isFuture(value)) onChange(value)
        }}
      />
      <Button
        variant='outline'
        size='icon'
        className='size-11 pointer-coarse:size-12'
        aria-label='Jour suivant'
        disabled={isFuture(next)}
        onClick={() => onChange(next)}
      >
        <ChevronRight />
      </Button>
      {day !== today && (
        <Button variant='ghost' onClick={() => onChange(today)}>
          Aujourd'hui
        </Button>
      )}
      <span className='ms-1 font-display font-semibold capitalize'>
        {dayLabel(day)}
      </span>
    </div>
  )
}
