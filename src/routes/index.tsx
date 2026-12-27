import { createFileRoute } from '@tanstack/react-router'
import { LandingPage } from '@/features/landing'

// Vitrine publique : visible par tous, connectés ou non.
export const Route = createFileRoute('/')({
  component: LandingPage,
})
