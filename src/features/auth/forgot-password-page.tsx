import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function ForgotPasswordPage() {
  const { t } = useTranslation('auth');
  return <Page title={t('recover.title')}>{null}</Page>;
}
