import { Outlet } from '@tanstack/react-router'
import { Lock, Store } from 'lucide-react'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { useMe } from '@/features/auth/queries'
import { type Role } from '@/features/auth/schemas'
import { SidebarNav } from './components/sidebar-nav'

const SECTIONS: {
  title: string
  href: string
  icon: React.JSX.Element
  roles?: Role[]
}[] = [
  {
    title: 'Restaurant',
    href: '/settings',
    icon: <Store size={18} />,
    roles: ['ADMIN'],
  },
  { title: 'Sécurité', href: '/settings/security', icon: <Lock size={18} /> },
]

export function Settings() {
  const { role } = useMe()
  const items = SECTIONS.filter((s) => !s.roles || s.roles.includes(role))

  return (
    <>
      <PageHeader
        title='Paramètres'
        description='Gère ton restaurant et la sécurité de ton compte.'
      />
      <Main fixed>
        <div className='flex flex-1 flex-col space-y-2 overflow-hidden md:space-y-2 lg:flex-row lg:space-y-0 lg:space-x-12'>
          <aside className='top-0 lg:sticky lg:w-1/5'>
            <SidebarNav items={items} />
          </aside>
          <div className='flex w-full overflow-y-hidden p-1'>
            <Outlet />
          </div>
        </div>
      </Main>
    </>
  )
}
