import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function ReportPage() {
  const { t } = useTranslation('common');
  return <Page title={t('nav.week')}>{null}</Page>;
}
