import { useCareTeam } from '@/shared/hooks/usePatient';
import { formatPhone } from '@/shared/utils/phone';

/**
 * The patient's practice, for the "call us" line when a side effect is reported. Undefined until
 * it has loaded (the line is left out until then).
 */
export function usePractice(): { name: string; phone: string } | undefined {
  const team = useCareTeam().data;
  return team?.location.phone
    ? { name: team.practiceName, phone: formatPhone(team.location.phone) }
    : undefined;
}
