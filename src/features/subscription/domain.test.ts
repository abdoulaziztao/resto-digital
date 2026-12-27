import { describe, expect, it } from 'vitest'
import { type Subscription } from '@/features/auth/schemas'
import {
  bannerFor,
  isBlocked,
  planOffers,
  subscribeMessage,
  summarize,
  whatsappUrl,
} from './domain'

const sub = (over: Partial<Subscription> = {}): Subscription => ({
  billingEnabled: true,
  state: 'TRIAL',
  planCode: null,
  endsAt: '2027-01-20T00:00:00Z',
  graceEndsAt: '2027-01-27T00:00:00Z',
  daysLeft: 20,
  ...over,
})

describe('isBlocked', () => {
  it('bloque uniquement quand l’abonnement est expiré', () => {
    expect(isBlocked(sub({ state: 'EXPIRED' }))).toBe(true)
    expect(isBlocked(sub({ state: 'GRACE' }))).toBe(false)
    expect(isBlocked(null)).toBe(false)
  })
})

describe('bannerFor', () => {
  it('ne dit rien sans facturation ou loin de la fin', () => {
    expect(bannerFor(sub({ billingEnabled: false, daysLeft: 1 }))).toBeNull()
    expect(bannerFor(sub({ daysLeft: 20 }))).toBeNull()
    expect(bannerFor(null)).toBeNull()
  })
  it('prévient dans les 7 derniers jours', () => {
    expect(bannerFor(sub({ daysLeft: 5 }))).toEqual({
      tone: 'warning',
      text: 'Ton essai gratuit se termine dans 5 jours.',
    })
    expect(bannerFor(sub({ state: 'ACTIVE', daysLeft: 1 }))?.text).toBe(
      'Ton abonnement se termine dans 1 jour.'
    )
    expect(bannerFor(sub({ daysLeft: 0 }))?.text).toBe(
      'Ton essai gratuit se termine aujourd’hui.'
    )
  })
  it('alerte fortement pendant la période de grâce', () => {
    const banner = bannerFor(sub({ state: 'GRACE', daysLeft: null }))
    expect(banner?.tone).toBe('danger')
    expect(banner?.text).toContain('27 janvier 2027')
  })
})

describe('summarize', () => {
  it('annonce l’accès gratuit quand la facturation est désactivée', () => {
    expect(
      summarize(sub({ billingEnabled: false, state: 'ACTIVE' })).title
    ).toBe('Accès gratuit')
  })
  it('décrit chaque état', () => {
    expect(summarize(sub()).title).toBe('Essai gratuit')
    expect(summarize(sub()).detail).toContain('20 janvier 2027')
    expect(summarize(sub({ state: 'ACTIVE' }), 'Mensuel').title).toBe(
      'Abonnement actif · Mensuel'
    )
    expect(summarize(sub({ state: 'GRACE' })).tone).toBe('danger')
    expect(summarize(sub({ state: 'EXPIRED' })).title).toBe('Accès suspendu')
  })
  it('passe en alerte quand la fin approche', () => {
    expect(summarize(sub({ daysLeft: 3 })).tone).toBe('warning')
  })
})

describe('planOffers', () => {
  const plans = [
    { code: 'ANNUEL', name: 'Annuel', durationMonths: 12, priceXof: 100000 },
    { code: 'MENSUEL', name: 'Mensuel', durationMonths: 1, priceXof: 10000 },
    {
      code: 'SEMESTRIEL',
      name: 'Semestriel',
      durationMonths: 6,
      priceXof: 55000,
    },
  ]
  it('trie par durée et calcule prix par mois et économie', () => {
    const offers = planOffers(plans)
    expect(offers.map((o) => o.code)).toEqual([
      'MENSUEL',
      'SEMESTRIEL',
      'ANNUEL',
    ])
    expect(offers[1]).toMatchObject({ perMonth: 9167, savings: 5000 })
    expect(offers[2]).toMatchObject({ perMonth: 8333, savings: 20000 })
    expect(offers[0].savings).toBe(0)
  })
  it('sans plan mensuel, pas d’économie affichée', () => {
    expect(planOffers(plans.slice(0, 1))[0].savings).toBe(0)
  })
})

describe('whatsappUrl', () => {
  it('construit le lien avec le message encodé, ou null sans numéro', () => {
    expect(whatsappUrl(undefined, 'x')).toBeNull()
    const url = whatsappUrl(
      '22670000000',
      subscribeMessage('Chez Awa', 'Mensuel')
    )
    expect(url).toContain('https://wa.me/22670000000?text=')
    expect(decodeURIComponent(url!)).toContain('« Mensuel »')
  })
})
