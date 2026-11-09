import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function OnboardingPage() {
  const { t } = useTranslation('common');
  return <Page title={t('app.name')}>{null}</Page>;
}

export function OnboardingImportPage() {
  const { t } = useTranslation('common');
  return <Page title={t('app.name')}>{null}</Page>;
}
