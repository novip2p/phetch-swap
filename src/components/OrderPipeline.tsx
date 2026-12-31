import { Fragment } from 'react';
import { Check } from 'lucide-react';
import { PIPELINE_STAGES, pipelineRank, type OrderStatus } from '@shared/status';
import { cn } from '@/lib/cn';
import { formatDateTime, shortAddress } from '@/lib/format';
import { CopyButton } from './Copy';

type StageKey = 'detecting' | 'bridging' | 'sending';

export interface PipelineProps {
  status: OrderStatus;
  timestamps: Partial<Record<StageKey, Date | string | null>>;
  hashes: Partial<Record<StageKey, string | null>>;
}

function useStageStates(status: OrderStatus) {
  const rank = pipelineRank(status);
  return PIPELINE_STAGES.map((stage, i) => {
    const state: 'done' | 'active' | 'pending' = rank > i ? 'done' : rank === i ? 'active' : 'pending';
    const fill: 'full' | 'moving' | 'empty' = rank > i ? 'full' : rank === i ? 'moving' : 'empty';
    return { stage, state, fill };
  });
}

function Node({ index, state }: { index: number; state: 'done' | 'active' | 'pending' }) {
  return (
    <span
      className={cn(
        'relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[13px] font-medium',
        state === 'done' && 'border-lime bg-lime text-carbon',
        state === 'active' && 'animate-[pulse-ring_2.2s_cubic-bezier(0.2,0.6,0.3,1)_infinite] border-lime bg-lime text-carbon',
        state === 'pending' && 'border-line-strong bg-panel-2 text-mute',
      )}
    >
      {state === 'done' ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
    </span>
  );
}

function Connector({ fill, vertical = false }: { fill: 'full' | 'moving' | 'empty'; vertical?: boolean }) {
  return (
    <div className={cn('relative overflow-hidden rounded-full bg-line-strong', vertical ? 'h-full w-[2px]' : 'h-[2px] flex-1')}>
      <div
        className={cn(
          'absolute transition-all duration-700 ease-out',
          vertical ? 'left-0 top-0 w-full' : 'inset-y-0 left-0',
          fill === 'full' && 'bg-lime',
          fill === 'moving' && 'bg-gradient-to-r from-lime via-white to-lime bg-[length:200%_100%] animate-[shimmer_1.6s_linear_infinite]',
        )}
        style={vertical ? { height: fill === 'full' ? '100%' : fill === 'moving' ? '55%' : '0%' } : { width: fill === 'full' ? '100%' : fill === 'moving' ? '55%' : '0%' }}
      />
    </div>
  );
}

const sameMinute = (a: Date | string | null | undefined, b: Date | string | null | undefined) => {
  if (!a || !b) return false;
  const ta = new Date(a).getTime();
  const tb = new Date(b).getTime();
  return Math.abs(ta - tb) < 60_000;
};

function StageDetail({ stage, state, time, prevTime, hash }: {
  stage: (typeof PIPELINE_STAGES)[number];
  state: 'done' | 'active' | 'pending';
  time?: Date | string | null;
  prevTime?: Date | string | null;
  hash?: string | null;
}) {
  const showTime = state !== 'pending' && time && !(state === 'done' && sameMinute(time, prevTime));
  return (
    <div>
      <div className={cn('text-[15px] font-medium', state === 'pending' && 'text-mute')}>{stage.label}</div>
      <div className="mt-0.5 text-[12.5px] text-mute">{state === 'done' ? stage.captionDone : stage.caption}</div>
      {showTime ? (
        <div className="mt-1.5 font-mono text-[11.5px] text-dim">{formatDateTime(time)}</div>
      ) : null}
      {hash ? (
        <div className="mt-2 inline-flex max-w-full items-center gap-1 rounded-lg border border-line bg-black/30 py-0.5 pl-2.5 pr-0.5">
          <span className="truncate font-mono text-[11.5px] text-mute">{shortAddress(hash, 8, 6)}</span>
          <CopyButton value={hash} className="h-7 w-7" iconClassName="h-3.5 w-3.5" />
        </div>
      ) : null}
    </div>
  );
}

export function OrderPipeline({ status, timestamps, hashes }: PipelineProps) {
  const stages = useStageStates(status);

  return (
    <div>
      {/* Desktop: horizontal rail */}
      <div className="hidden items-center md:flex" aria-hidden="true">
        {stages.map(({ stage, state, fill }, i) => (
          <Fragment key={stage.status}>
            <Node index={i} state={state} />
            {i < stages.length - 1 ? <Connector fill={fill} /> : null}
          </Fragment>
        ))}
      </div>
      <ol className="mt-5 hidden gap-6 md:grid md:grid-cols-3">
        {stages.map(({ stage, state }, i) => (
          <li key={stage.status}>
            <StageDetail
              stage={stage}
              state={state}
              time={timestamps[stage.status]}
              prevTime={i > 0 ? timestamps[stages[i - 1].stage.status] : null}
              hash={hashes[stage.status]}
            />
          </li>
        ))}
      </ol>

      {/* Mobile: vertical rail */}
      <ol className="space-y-0 md:hidden">
        {stages.map(({ stage, state, fill }, i) => (
          <li key={stage.status} className="flex gap-4">
            <div className="flex flex-col items-center">
              <Node index={i} state={state} />
              {i < stages.length - 1 ? (
                <div className="my-1.5 h-full min-h-10 w-[2px]">
                  <Connector fill={fill} vertical />
                </div>
              ) : null}
            </div>
            <div className={cn('pb-8', i === stages.length - 1 && 'pb-0')}>
              <StageDetail
                stage={stage}
                state={state}
                time={timestamps[stage.status]}
                prevTime={i > 0 ? timestamps[stages[i - 1].stage.status] : null}
                hash={hashes[stage.status]}
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
