import { createFileRoute } from '@tanstack/react-router'
import { requireRole } from '@/features/auth/guards'
import { TablesPage } from '@/features/tables'

export const Route = createFileRoute('/_authenticated/tables/')({
  beforeLoad: ({ context }) => requireRole(context.queryClient, ['ADMIN']),
  component: TablesPage,
})
