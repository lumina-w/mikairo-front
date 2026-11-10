import type { UseFormRegisterReturn } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { env } from '@/app/env/env';
import { Checkbox } from '@/shared/ui/atoms/checkbox';
import { FieldMessage } from '@/shared/ui/atoms/label';

function PolicyLink({ children }: { children?: React.ReactNode }) {
  return env.privacyPolicyUrl ? (
    <a
      href={env.privacyPolicyUrl}
      target="_blank"
      rel="noreferrer noopener"
      className="font-semibold"
    >
      {children}
    </a>
  ) : (
    <span className="font-semibold">{children}</span>
  );
}

/**
 * The two consents of every new account (Law 1581): the privacy policy and,
 * separately, the treatment of sensitive data. Shared by the email signup and
 * the completion of a first Google sign-in.
 */
export function ConsentFields({
  terms,
  sensitive,
  termsError,
  sensitiveError,
}: {
  terms: UseFormRegisterReturn;
  sensitive: UseFormRegisterReturn;
  termsError: boolean;
  sensitiveError: boolean;
}) {
  const { t } = useTranslation('auth');
  return (
    <>
      <div className="flex flex-col gap-1">
        <label className="flex items-start gap-3 text-sm text-ink">
          <Checkbox
            className="mt-0.5"
            aria-invalid={termsError ? true : undefined}
            aria-describedby={termsError ? 'terms-error' : undefined}
            {...terms}
          />
          <span>
            <Trans t={t} i18nKey="register.terms" components={{ link: <PolicyLink /> }} />
          </span>
        </label>
        {termsError ? (
          <FieldMessage id="terms-error" tone="error">
            {t('errors.termsRequired')}
          </FieldMessage>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <label className="flex items-start gap-3 text-sm text-ink">
          <Checkbox
            className="mt-0.5"
            aria-invalid={sensitiveError ? true : undefined}
            aria-describedby="sensitive-help"
            {...sensitive}
          />
          <span>
            <Trans t={t} i18nKey="register.sensitive" components={{ link: <PolicyLink /> }} />
          </span>
        </label>
        <FieldMessage id="sensitive-help" tone={sensitiveError ? 'error' : 'helper'}>
          {sensitiveError ? t('errors.sensitiveRequired') : t('register.sensitiveHelp')}
        </FieldMessage>
      </div>
    </>
  );
}
