import { useQuery } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';

import { getToDo } from '../services/todoService';
import type { ToDoItem } from '../types';

/** Late tests and medicines to check: drawn in red and counted as overdue. */
export const isUrgent = (item: ToDoItem) => !!item.overdue || item.kind === 'meds';

/** The To do list, split into its cards. */
export function useToDo() {
  const query = useQuery({ queryKey: QUERY_ROOTS.todo, queryFn: getToDo });
  const load = useLoadState(query);
  const data = query.data;
  const items = data?.items ?? [];
  const of = (group: ToDoItem['group']) => items.filter((i) => i.group === group);
  const groups = {
    needs: of('needs'),
    coming: of('coming'),
    visit: of('visit'),
    booked: of('booked'),
    done: of('done'),
  };
  const open = [...groups.needs, ...groups.coming, ...groups.visit, ...groups.booked];
  return {
    ...load,
    groups,
    openCount: open.length,
    urgent: open.filter(isUrgent),
  };
}
