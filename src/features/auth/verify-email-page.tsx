import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function VerifyEmailPage() {
  const { t } = useTranslation('auth');
  return <Page title={t('verify.title')}>{null}</Page>;
}
