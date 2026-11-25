export const STEP_STATE = {
  done: 'done',
  current: 'current',
  upcoming: 'upcoming',
} as const
export type StepState = (typeof STEP_STATE)[keyof typeof STEP_STATE]

export interface ProgressStep {
  label: string
  state: StepState
}
