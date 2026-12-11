import { problemMessage } from '@/shared/api/problem';
import { useLoadState } from '@/shared/hooks/useLoadState';
import { useConfirmDetails, usePatientDetails } from '@/shared/hooks/usePatient';

/** "Is this you?": the details the clinic holds, and Continue. */
export function useAboutYou(onConfirmed: () => void) {
  const details = usePatientDetails();
  const confirmation = useConfirmDetails();
  const load = useLoadState(details);

  function confirm() {
    if (confirmation.isPending || !details.data) return;
    confirmation.mutate(undefined, { onSuccess: onConfirmed });
  }

  const formError = confirmation.isError
    ? problemMessage(confirmation.error, 'Something went wrong. Please try again.')
    : undefined;

  return { profile: details.data, load, formError, saving: confirmation.isPending, confirm };
}
