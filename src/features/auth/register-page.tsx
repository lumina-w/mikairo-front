import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function RegisterPage() {
  const { t } = useTranslation('auth');
  return <Page title={t('register.title')}>{null}</Page>;
}
