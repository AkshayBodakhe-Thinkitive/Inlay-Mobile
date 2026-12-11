import { useConfirmDetails, usePatientDetails } from '@/shared/hooks/usePatient';

/** "Is this you?": the details the clinic holds, and Continue. */
export function useAboutYou(onConfirmed: () => void) {
  const details = usePatientDetails();
  const confirmation = useConfirmDetails();

  function confirm() {
    if (confirmation.isPending || !details.data) return;
    confirmation.mutate(undefined, { onSuccess: onConfirmed });
  }

  const formError = details.isError
    ? 'We couldn’t load your details. Please try again.'
    : confirmation.isError
      ? 'Something went wrong. Please try again.'
      : undefined;

  return { profile: details.data, formError, saving: confirmation.isPending, confirm };
}
