import { ContentSection } from '../components/content-section'
import { PasswordForm } from './password-form'

export function SettingsSecurity() {
  return (
    <ContentSection
      title='Sécurité'
      desc='Change ton mot de passe. Les autres appareils connectés seront déconnectés.'
    >
      <PasswordForm />
    </ContentSection>
  )
}
