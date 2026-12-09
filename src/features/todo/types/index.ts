/** Which card an item sits on. */
export type ToDoGroup = 'needs' | 'coming' | 'visit' | 'booked' | 'done';

export type ToDoKind = 'questionnaire' | 'order' | 'gap' | 'meds' | 'appointment' | 'review';

export type ToDoIcon = 'file' | 'flask' | 'calendar' | 'pill' | 'stethoscope';

/** The row's one small action. */
export type ToDoActionLabel = 'Start' | 'Book' | 'Call' | 'Check';

export type ToDoItem = {
  id: string;
  group: ToDoGroup;
  kind: ToDoKind;
  icon: ToDoIcon;
  /** An action in Needs ("Book your mammogram"), a name elsewhere. */
  title: string;
  /** The line under the title. Facts split by ". " are drawn with dots between them. */
  meta?: string;
  /** A test past its due date: drawn in red, with "Due <day>" as its line. */
  overdue?: { due: string };
  /** Something on a day, drawn as a date block in place of the icon. */
  date?: { month: string; day: string };
  action?: { label: ToDoActionLabel; tel?: string };
};

export type ToDoData = { items: ToDoItem[] };
