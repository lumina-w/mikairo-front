import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function TodayPage() {
  const { t } = useTranslation('common');
  return <Page title={t('nav.today')}>{null}</Page>;
}
