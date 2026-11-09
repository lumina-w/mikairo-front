import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function LoginPage() {
  const { t } = useTranslation('auth');
  return <Page title={t('login.title')}>{null}</Page>;
}
