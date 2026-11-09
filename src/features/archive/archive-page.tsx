import { useTranslation } from 'react-i18next';
import { Page } from '@/shared/ui/templates/page';

export function ArchivePage() {
  const { t } = useTranslation('common');
  return <Page title={t('nav.archive')}>{null}</Page>;
}
