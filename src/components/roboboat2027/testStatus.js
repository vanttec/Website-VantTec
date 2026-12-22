import { CircleCheck, CircleX, Clock } from 'lucide-react';

/** Icon, words and colour of each test status. */
export const STATUS = {
  passed: { icon: CircleCheck, label: 'Passed', text: 'text-success', ring: 'border-success' },
  failed: { icon: CircleX, label: 'Failed', text: 'text-error', ring: 'border-error' },
  'in-progress': { icon: Clock, label: 'In progress', text: 'text-pending', ring: 'border-pending' },
};
