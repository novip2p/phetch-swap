export const ORDER_STATUSES = [
  'awaiting_deposit',
  'detecting',
  'bridging',
  'sending',
  'completed',
  'expired',
  'cancelled',
  'failed',
  'refunded',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type StatusTone = 'idle' | 'active' | 'success' | 'danger' | 'muted';

export interface StatusMeta {
  label: string;
  short: string;
  tone: StatusTone;
}

export const STATUS_META: Record<OrderStatus, StatusMeta> = {
  awaiting_deposit: { label: 'Awaiting deposit', short: 'Awaiting', tone: 'idle' },
  detecting: { label: 'Detecting deposit', short: 'Detecting', tone: 'active' },
  bridging: { label: 'Bridging / swapping', short: 'Bridging', tone: 'active' },
  sending: { label: 'Sending to recipient', short: 'Sending', tone: 'active' },
  completed: { label: 'Completed', short: 'Done', tone: 'success' },
  expired: { label: 'Expired', short: 'Expired', tone: 'muted' },
  cancelled: { label: 'Cancelled', short: 'Cancelled', tone: 'muted' },
  failed: { label: 'Failed', short: 'Failed', tone: 'danger' },
  refunded: { label: 'Refunded', short: 'Refunded', tone: 'muted' },
};

/** Stages shown in the tracker, in order. */
export const PIPELINE_STAGES = [
  { status: 'detecting', label: 'Detecting', caption: 'Waiting for your deposit to arrive', captionDone: 'Deposit received' },
  { status: 'bridging', label: 'Bridging / Swapping', caption: 'Converting to your target asset', captionDone: 'Converted to your target asset' },
  { status: 'sending', label: 'Sending', caption: 'Delivering to the recipient wallet', captionDone: 'Delivered to the recipient wallet' },
] as const satisfies ReadonlyArray<{ status: OrderStatus; label: string; caption: string; captionDone: string }>;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export function isActiveStatus(status: OrderStatus): boolean {
  return status === 'detecting' || status === 'bridging' || status === 'sending';
}

export function isTerminalStatus(status: OrderStatus): boolean {
  return (
    status === 'completed' ||
    status === 'expired' ||
    status === 'cancelled' ||
    status === 'failed' ||
    status === 'refunded'
  );
}

/** 0-based rank within the processing pipeline; -1 before processing starts. */
export function pipelineRank(status: OrderStatus): number {
  switch (status) {
    case 'detecting':
      return 0;
    case 'bridging':
      return 1;
    case 'sending':
      return 2;
    case 'completed':
      return 3;
    default:
      return -1;
  }
}

/** Sort key for timeline events: stage order first, terminal outcomes last. */
export const TIMELINE_RANK: Record<OrderStatus, number> = {
  awaiting_deposit: 0,
  detecting: 1,
  bridging: 2,
  sending: 3,
  completed: 4,
  expired: 5,
  cancelled: 5,
  failed: 5,
  refunded: 5,
};
