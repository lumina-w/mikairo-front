import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function ResetPasswordPage() {
  const { t } = useTranslation('auth');
  return <Page title={t('reset.title')}>{null}</Page>;
}
