import { AlarmClockIcon } from "lucide-react";
import { useGT } from "gt-react";
import { useEffect, useState } from "react";

import { useStableCallback } from "../../hooks/useStableCallback";
import { cn } from "~/lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Popover, PopoverPopup, PopoverTrigger } from "../ui/popover";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";
import { useComposerMenuProps } from "./composerEventScope";
import {
  defaultScheduledSendTimeValue,
  formatScheduledSendClock,
  resolveScheduledSendRemaining,
  resolveScheduledSendTimeValue,
} from "./composerScheduledSend.logic";

const MINUTE_MS = 60_000;

/** Sends the composer draft at a chosen time. The schedule lives only in this component. */
export function ComposerScheduledSend(props: {
  hasSendableContent: boolean;
  disabled: boolean;
  onFire: () => void;
}) {
  const gt = useGT();
  const composerFloatingLayerProps = useComposerMenuProps();
  const [scheduledAt, setScheduledAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [open, setOpen] = useState(false);
  const [timeValue, setTimeValue] = useState("");
  const onFire = useStableCallback(props.onFire);

  // An emptied draft (sent by hand or cleared) has nothing left to send.
  if (scheduledAt !== null && !props.hasSendableContent) {
    setScheduledAt(null);
  }

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- polls the clock each second so sleep and background throttling cannot stretch one long timeout
  useEffect(() => {
    if (scheduledAt === null) return;
    const interval = window.setInterval(() => {
      const current = Date.now();
      if (current >= scheduledAt) {
        setScheduledAt(null);
        onFire();
        return;
      }
      setNow(current);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [scheduledAt, onFire]);

  const schedule = (target: number) => {
    setScheduledAt(target);
    setNow(Date.now());
    setOpen(false);
  };
  const scheduleTimeValue = () => {
    const target = resolveScheduledSendTimeValue(timeValue, Date.now());
    if (target !== null) schedule(target);
  };

  const presets = [
    { minutes: 5, label: gt`In 5 min` },
    { minutes: 15, label: gt`In 15 min` },
    { minutes: 30, label: gt`In 30 min` },
    { minutes: 60, label: gt`In 1 hour` },
    { minutes: 120, label: gt`In 2 hours` },
    { minutes: 180, label: gt`In 3 hours` },
  ];
  const scheduledClock = scheduledAt === null ? null : formatScheduledSendClock(scheduledAt);
  const remaining = scheduledAt === null ? null : resolveScheduledSendRemaining(scheduledAt, now);
  const remainingLabel =
    remaining === null
      ? null
      : remaining.hours === 0
        ? gt`in ${{ minutes: remaining.minutes }} min`
        : remaining.minutes === 0
          ? gt`in ${{ hours: remaining.hours }} h`
          : gt`in ${{ hours: remaining.hours }} h ${{ minutes: remaining.minutes }} min`;
  const triggerLabel =
    scheduledClock === null ? gt`Schedule send` : gt`Sends at ${{ time: scheduledClock }}`;
  const disabled = props.disabled || (scheduledAt === null && !props.hasSendableContent);

  return (
    <Popover
      open={open && !disabled}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          setNow(Date.now());
          setTimeValue(defaultScheduledSendTimeValue(Date.now()));
        }
        setOpen(nextOpen);
      }}
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={triggerLabel}
                  className={cn(
                    "flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full text-sm transition-colors duration-150 disabled:pointer-events-none disabled:opacity-64 sm:h-7 sm:min-w-7 [&_svg]:pointer-events-none [&_svg]:size-4",
                    scheduledClock === null
                      ? "text-muted-foreground hover:bg-accent hover:text-foreground data-popup-open:bg-accent"
                      : "bg-primary/12 px-2.5 font-medium text-primary hover:bg-primary/18",
                  )}
                />
              }
            />
          }
        >
          <AlarmClockIcon aria-hidden="true" />
          {scheduledClock === null ? null : <span className="tabular-nums">{scheduledClock}</span>}
        </TooltipTrigger>
        <TooltipPopup side="top">{triggerLabel}</TooltipPopup>
      </Tooltip>
      <PopoverPopup side="top" align="start" {...composerFloatingLayerProps}>
        {scheduledAt === null ? (
          <div className="flex w-56 flex-col gap-2">
            <div className="grid grid-cols-3 gap-1">
              {presets.map(({ minutes, label }) => (
                <Button
                  key={minutes}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => schedule(Date.now() + minutes * MINUTE_MS)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <Input
                type="time"
                size="sm"
                aria-label={gt`Send time`}
                value={timeValue}
                onChange={(event) => setTimeValue(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  // Portal events still bubble to the composer form and its key handlers.
                  event.preventDefault();
                  event.stopPropagation();
                  scheduleTimeValue();
                }}
              />
              <Button type="button" size="sm" onClick={scheduleTimeValue}>
                {gt({ context: "verb, sets a send time" })`Schedule`}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex w-56 flex-col gap-2">
            <p className="text-sm">
              {gt`Sends at ${{ time: scheduledClock }} (${{ remaining: remainingLabel }})`}
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setScheduledAt(null);
                setOpen(false);
              }}
            >
              {gt({ context: "verb, cancels the scheduled send" })`Cancel`}
            </Button>
          </div>
        )}
      </PopoverPopup>
    </Popover>
  );
}
