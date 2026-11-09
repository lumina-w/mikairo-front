import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function CalendarPage() {
  const { t } = useTranslation('common');
  return <Page title={t('nav.calendar')}>{null}</Page>;
}
