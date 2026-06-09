import {
   DndContext,
   type DragEndEvent,
   type DragMoveEvent,
   type DragOverEvent,
   type DragStartEvent,
   PointerSensor,
   useDraggable,
   useDroppable,
   useSensor,
   useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Clock, Settings, X } from "lucide-react";
import { nanoid } from "nanoid";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface TimeSpan {
   active?: boolean;
   id: string;
   week_day: number;
   start_time: string;
   end_time: string;
   label?: string;
}

export interface AvailabilityProps {
   value?: TimeSpan[];
   onValueChange?: (value: TimeSpan[]) => void;
   disabled?: TimeSpan[];
   days?: number[];
   showAllDays?: boolean;
   timeIncrements?: number;
   startTime?: number;
   endTime?: number;
   useAmPm?: boolean;
   mergeAdjacent?: boolean;
   slotClassName?: string;
   slotVariant?: "default" | "success" | "destructive";
   defaultLabel?: string;
   className?: string;
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function timeToMinutes(time: string) {
   const [hours, minutes] = time.split(":").map(Number);
   return hours * 60 + minutes;
}

function minutesToTime(minutes: number) {
   const hours = Math.floor(minutes / 60);
   const remainingMinutes = minutes % 60;
   return `${hours.toString().padStart(2, "0")}:${remainingMinutes.toString().padStart(2, "0")}`;
}

function formatDisplayTime(time: string, useAmPm: boolean) {
   if (!useAmPm) return time;

   const [hours, minutes] = time.split(":").map(Number);
   const period = hours >= 12 ? "PM" : "AM";
   const displayHours = hours % 12 || 12;

   return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
}

function mergeAdjacentSpans(spans: TimeSpan[]): TimeSpan[] {
   if (spans.length === 0) return spans;

   const byDay = new Map<number, TimeSpan[]>();

   spans.forEach(span => {
      const daySpans = byDay.get(span.week_day) ?? [];
      daySpans.push(span);
      byDay.set(span.week_day, daySpans);
   });

   const merged: TimeSpan[] = [];

   byDay.forEach(daySpans => {
      const sorted = [...daySpans].sort((left, right) => timeToMinutes(left.start_time) - timeToMinutes(right.start_time));

      let current = sorted[0];

      for (let index = 1; index < sorted.length; index += 1) {
         const next = sorted[index];

         if (current.end_time === next.start_time) {
            current = {
               ...current,
               end_time: next.end_time,
            };
         } else {
            merged.push(current);
            current = next;
         }
      }

      merged.push(current);
   });

   return merged;
}

function useCalendarCreation({
   containerRef,
   timeIncrements,
   startTime,
   endTime,
   events,
   disabledEvents = [],
   onCreate,
   dayIndex,
   isDayDisabled = false,
}: {
   containerRef: React.RefObject<HTMLDivElement | null>;
   timeIncrements: number;
   startTime: number;
   endTime: number;
   events: TimeSpan[];
   disabledEvents?: TimeSpan[];
   onCreate: (dayIndex: number, start: number, end: number) => void;
   dayIndex: number;
   isDayDisabled?: boolean;
}) {
   const [isCreating, setIsCreating] = React.useState(false);
   const [creationStart, setCreationStart] = React.useState<number | null>(null);
   const [currentMouseY, setCurrentMouseY] = React.useState<number | null>(null);

   const totalMinutes = (endTime - startTime) * 60;
   const startOffset = startTime * 60;

   const sortedConstraints = React.useMemo(() => {
      return [...events, ...disabledEvents].sort((left, right) => timeToMinutes(left.start_time) - timeToMinutes(right.start_time));
   }, [disabledEvents, events]);

   function getMinutesFromY(y: number) {
      if (!containerRef.current) return 0;

      const rect = containerRef.current.getBoundingClientRect();
      const relativeY = y - rect.top;
      const percentage = Math.max(0, Math.min(1, relativeY / rect.height));
      const minutes = percentage * totalMinutes + startOffset;

      return Math.round(minutes / timeIncrements) * timeIncrements;
   }

   function handlePointerDown(event: React.PointerEvent) {
      if (isDayDisabled) return;
      if (event.target !== event.currentTarget) return;

      event.preventDefault();
      containerRef.current?.setPointerCapture(event.pointerId);

      const startMinutes = getMinutesFromY(event.clientY);
      const isOverlapping = sortedConstraints.some(constraint => {
         const constraintStart = timeToMinutes(constraint.start_time);
         const constraintEnd = timeToMinutes(constraint.end_time);
         return startMinutes >= constraintStart && startMinutes < constraintEnd;
      });

      if (isOverlapping) return;

      const previousEvent = sortedConstraints.filter(constraint => timeToMinutes(constraint.end_time) <= startMinutes).pop();
      const nextEvent = sortedConstraints.find(constraint => timeToMinutes(constraint.start_time) >= startMinutes);

      const minStartMinutes = previousEvent ? timeToMinutes(previousEvent.end_time) : startOffset;
      const maxEndMinutes = nextEvent ? timeToMinutes(nextEvent.start_time) : endTime * 60;

      setCreationStart(startMinutes);
      setCurrentMouseY(startMinutes);
      setIsCreating(true);

      function handlePointerMove(pointerEvent: PointerEvent) {
         const currentMinutes = getMinutesFromY(pointerEvent.clientY);
         const clampedMinutes = Math.max(minStartMinutes, Math.min(currentMinutes, maxEndMinutes));

         setCurrentMouseY(clampedMinutes);
      }

      function handlePointerUp(pointerEvent: PointerEvent) {
         const currentMinutes = getMinutesFromY(pointerEvent.clientY);

         let finalStart = Math.min(startMinutes, currentMinutes);
         let finalEnd = Math.max(startMinutes, currentMinutes);

         finalStart = Math.max(minStartMinutes, finalStart);
         finalEnd = Math.min(maxEndMinutes, finalEnd);

         if (finalEnd - finalStart < timeIncrements) {
            finalEnd = Math.min(finalStart + timeIncrements, maxEndMinutes);
         }

         if (finalEnd - finalStart <= timeIncrements) {
            finalEnd = Math.min(finalStart + 60, maxEndMinutes);
         }

         if (finalEnd > finalStart) {
            onCreate(dayIndex, finalStart, finalEnd);
         }

         setIsCreating(false);
         setCreationStart(null);
         setCurrentMouseY(null);
         containerRef.current?.releasePointerCapture(pointerEvent.pointerId);
         window.removeEventListener("pointermove", handlePointerMove);
         window.removeEventListener("pointerup", handlePointerUp);
      }

      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
   }

   return {
      creationStart,
      currentMouseY,
      handlePointerDown,
      isCreating,
      sortedConstraints,
      startOffset,
      totalMinutes,
   };
}

const AvailabilityDragContext = React.createContext<{
   activeId: string | null;
   activeSpan: TimeSpan | null;
   overDayIndex: number | null;
   deltaY: number;
   timeIncrements: number;
   isDropValid: boolean;
} | null>(null);

export function Availability({
   value = [],
   onValueChange,
   disabled = [],
   days = [0, 1, 2, 3, 4, 5, 6],
   showAllDays = true,
   timeIncrements = 30,
   startTime = 7,
   endTime = 23,
   useAmPm = false,
   mergeAdjacent = true,
   slotClassName = "bg-muted",
   slotVariant = "default",
   defaultLabel = "Available slot",
   className,
}: AvailabilityProps) {
   const [internalValue, setInternalValue] = React.useState<TimeSpan[]>(value);
   const [activeId, setActiveId] = React.useState<string | null>(null);
   const [overDayIndex, setOverDayIndex] = React.useState<number | null>(null);
   const [deltaY, setDeltaY] = React.useState(0);
   const [isDropValid, setIsDropValid] = React.useState(true);
   const mainContainerRef = React.useRef<HTMLDivElement>(null);

   const renderedDays = React.useMemo(() => {
      return showAllDays ? [0, 1, 2, 3, 4, 5, 6] : days;
   }, [days, showAllDays]);

   React.useEffect(() => {
      setInternalValue(value);
   }, [value]);

   function updateValue(newValue: TimeSpan[], shouldMerge = false) {
      const finalValue = shouldMerge && mergeAdjacent ? mergeAdjacentSpans(newValue) : newValue;
      setInternalValue(finalValue);
      onValueChange?.(finalValue);
   }

   function handleResize(id: string, newStart: string, newEnd: string, isComplete = false) {
      updateValue(
         internalValue.map(span => {
            if (span.id === id) {
               return { ...span, end_time: newEnd, start_time: newStart };
            }
            return span;
         }),
         isComplete
      );
   }

   function handleCreate(dayIndex: number, startMinutes: number, endMinutes: number) {
      const newSpan: TimeSpan = {
         active: true,
         end_time: minutesToTime(endMinutes),
         id: nanoid(),
         label: defaultLabel,
         start_time: minutesToTime(startMinutes),
         week_day: dayIndex,
      };

      updateValue([...internalValue, newSpan], true);
   }

   function handleDelete(id: string) {
      updateValue(
         internalValue.filter(span => span.id !== id),
         true
      );
   }

   function handleMove(id: string, newStart: string, newEnd: string, newDayIndex: number) {
      updateValue(
         internalValue.map(span => {
            if (span.id === id) {
               return {
                  ...span,
                  end_time: newEnd,
                  start_time: newStart,
                  week_day: newDayIndex,
               };
            }
            return span;
         }),
         true
      );
   }

   function validatePlacement(
      span: TimeSpan,
      targetDayIndex: number,
      deltaY: number,
      containerHeight: number
   ): { isValid: boolean; newStart: number; duration: number } {
      const totalMinutes = (endTime - startTime) * 60;
      const pixelsPerMinute = containerHeight / totalMinutes;
      const deltaMinutesRaw = deltaY / pixelsPerMinute;
      const deltaMinutes = Math.round(deltaMinutesRaw / timeIncrements) * timeIncrements;
      const originalStart = timeToMinutes(span.start_time);
      const duration = timeToMinutes(span.end_time) - originalStart;
      const newStart = originalStart + deltaMinutes;
      const newEnd = newStart + duration;
      const dayStartMinutes = startTime * 60;
      const dayEndMinutes = endTime * 60;

      if (newStart < dayStartMinutes || newEnd > dayEndMinutes) {
         return { duration, isValid: false, newStart };
      }

      if (!days.includes(targetDayIndex)) {
         return { duration, isValid: false, newStart };
      }

      const dayEvents = internalValue.filter(event => event.week_day === targetDayIndex && event.id !== span.id);
      const hasEventOverlap = dayEvents.some(event => {
         const eventStart = timeToMinutes(event.start_time);
         const eventEnd = timeToMinutes(event.end_time);
         return newStart < eventEnd && newEnd > eventStart;
      });

      if (hasEventOverlap) {
         return { duration, isValid: false, newStart };
      }

      const dayDisabled = disabled.filter(event => event.week_day === targetDayIndex);
      const hasDisabledOverlap = dayDisabled.some(event => {
         const eventStart = timeToMinutes(event.start_time);
         const eventEnd = timeToMinutes(event.end_time);
         return newStart < eventEnd && newEnd > eventStart;
      });

      if (hasDisabledOverlap) {
         return { duration, isValid: false, newStart };
      }

      return { duration, isValid: true, newStart };
   }

   const sensors = useSensors(
      useSensor(PointerSensor, {
         activationConstraint: {
            distance: 8,
         },
      })
   );

   function checkValidity(activeSpanId: string, overId: string | number | undefined, currentDeltaY: number) {
      if (!mainContainerRef.current || !overId) {
         setIsDropValid(false);
         return;
      }

      const span = internalValue.find(item => item.id === activeSpanId);
      if (!span) return;

      const targetDayIndex = Number.parseInt(overId.toString().replace("day-", ""), 10);

      if (Number.isNaN(targetDayIndex)) {
         setIsDropValid(false);
         return;
      }

      const result = validatePlacement(span, targetDayIndex, currentDeltaY, mainContainerRef.current.clientHeight);

      setIsDropValid(result.isValid);
   }

   function handleDragStart(event: DragStartEvent) {
      setActiveId(event.active.id as string);
      setDeltaY(0);
      setOverDayIndex(null);
      setIsDropValid(true);
   }

   function handleDragMove(event: DragMoveEvent) {
      setDeltaY(event.delta.y);
      checkValidity(event.active.id as string, event.over?.id, event.delta.y);
   }

   function handleDragOver(event: DragOverEvent) {
      if (event.over) {
         const nextDayIndex = Number.parseInt(event.over.id.toString().replace("day-", ""), 10);

         setOverDayIndex(Number.isNaN(nextDayIndex) ? null : nextDayIndex);
      } else {
         setOverDayIndex(null);
      }

      checkValidity(event.active.id as string, event.over?.id, event.delta.y);
   }

   function handleDragCancel() {
      setActiveId(null);
      setOverDayIndex(null);
      setDeltaY(0);
      setIsDropValid(true);
   }

   function handleDragEnd(event: DragEndEvent) {
      const { active, delta, over } = event;

      setActiveId(null);
      setOverDayIndex(null);
      setDeltaY(0);
      setIsDropValid(true);

      const span = internalValue.find(item => item.id === active.id);
      if (!span || !mainContainerRef.current || !over) return;

      const targetDayIndex = Number.parseInt(over.id.toString().replace("day-", ""), 10);

      if (Number.isNaN(targetDayIndex)) return;

      const { isValid, newStart, duration } = validatePlacement(span, targetDayIndex, delta.y, mainContainerRef.current.clientHeight);

      if (!isValid) return;

      handleMove(span.id, minutesToTime(newStart), minutesToTime(newStart + duration), targetDayIndex);
   }

   const activeSpan = React.useMemo(() => internalValue.find(span => span.id === activeId) ?? null, [activeId, internalValue]);

   return (
      <DndContext
         sensors={sensors}
         onDragStart={handleDragStart}
         onDragMove={handleDragMove}
         onDragOver={handleDragOver}
         onDragEnd={handleDragEnd}
         onDragCancel={handleDragCancel}
      >
         <AvailabilityDragContext.Provider
            value={{
               activeId,
               activeSpan,
               deltaY,
               isDropValid,
               overDayIndex,
               timeIncrements,
            }}
         >
            <div
               suppressHydrationWarning
               className={cn(
                  "flex h-[600px] w-full touch-none flex-col overflow-hidden rounded-md border bg-background select-none",
                  className
               )}
            >
               <div className="flex w-full border-b bg-muted/40">
                  <div className="w-16 shrink-0 border-e p-2 text-xs font-medium text-muted-foreground" />
                  <div className="flex flex-1">
                     {renderedDays.map(dayIndex => {
                        const isActive = days.includes(dayIndex);

                        return (
                           <div
                              key={dayIndex}
                              className={cn(
                                 "flex-1 border-e px-2 py-3 text-center text-sm font-medium last:border-e-0",
                                 !isActive && "bg-muted/30 text-muted-foreground"
                              )}
                           >
                              {DAYS[dayIndex]}
                           </div>
                        );
                     })}
                  </div>
               </div>

               <div
                  className="relative flex flex-1 overflow-y-auto"
                  ref={mainContainerRef}
               >
                  <div className="flex w-16 shrink-0 flex-col border-e bg-muted/10">
                     {Array.from({ length: endTime - startTime }).map((_, index) => {
                        const hour = startTime + index;

                        return (
                           <div
                              key={hour}
                              className="relative flex flex-1 items-center justify-start border-b border-dashed border-muted-foreground/20 ps-3"
                           >
                              <span className="text-xs text-muted-foreground">{formatDisplayTime(`${hour}:00`, useAmPm)}</span>
                           </div>
                        );
                     })}
                  </div>

                  <div className="relative flex flex-1">
                     <div className="pointer-events-none absolute inset-0 flex flex-col">
                        {Array.from({ length: endTime - startTime }).map((_, index) => (
                           <div
                              key={index}
                              className="relative w-full flex-1 border-b border-dashed border-foreground/10 dark:border-muted/60"
                           />
                        ))}
                     </div>

                     {renderedDays.map(dayIndex => {
                        const isActive = days.includes(dayIndex);

                        return (
                           <DayColumn
                              key={dayIndex}
                              dayIndex={dayIndex}
                              startTime={startTime}
                              endTime={endTime}
                              timeIncrements={timeIncrements}
                              events={internalValue.filter(event => event.week_day === dayIndex)}
                              disabledEvents={disabled.filter(event => event.week_day === dayIndex)}
                              onCreate={handleCreate}
                              onResize={handleResize}
                              onDelete={handleDelete}
                              useAmPm={useAmPm}
                              isDayDisabled={!isActive}
                              slotClassName={slotClassName}
                              slotVariant={slotVariant}
                           />
                        );
                     })}
                  </div>
               </div>
            </div>
         </AvailabilityDragContext.Provider>
      </DndContext>
   );
}

interface DayColumnProps {
   dayIndex: number;
   startTime: number;
   endTime: number;
   timeIncrements: number;
   events: TimeSpan[];
   disabledEvents?: TimeSpan[];
   onCreate: (dayIndex: number, start: number, end: number) => void;
   onResize: (id: string, start: string, end: string, isComplete?: boolean) => void;
   onDelete: (id: string) => void;
   useAmPm: boolean;
   isDayDisabled?: boolean;
   slotClassName?: string;
   slotVariant?: "default" | "success" | "destructive";
}

function DayColumn({
   dayIndex,
   startTime,
   endTime,
   timeIncrements,
   events,
   disabledEvents = [],
   onCreate,
   onResize,
   onDelete,
   useAmPm,
   isDayDisabled = false,
   slotClassName = "bg-muted",
   slotVariant = "default",
}: DayColumnProps) {
   const containerRef = React.useRef<HTMLDivElement>(null);
   const [containerHeight, setContainerHeight] = React.useState(0);
   const context = React.useContext(AvailabilityDragContext);
   const { setNodeRef } = useDroppable({
      disabled: isDayDisabled,
      id: `day-${dayIndex}`,
   });

   function mergedRef(node: HTMLDivElement | null) {
      containerRef.current = node;
      setContainerHeight(node?.clientHeight ?? 0);
      setNodeRef(node);
   }

   const { isCreating, creationStart, currentMouseY, totalMinutes, startOffset, sortedConstraints, handlePointerDown } =
      useCalendarCreation({
         containerRef,
         dayIndex,
         disabledEvents,
         endTime,
         events,
         isDayDisabled,
         onCreate,
         startTime,
         timeIncrements,
      });

   const showGhost = context?.activeId && context.overDayIndex === dayIndex && containerHeight > 0 && !isDayDisabled;

   const ghostStyle = React.useMemo(() => {
      if (!showGhost || !context?.activeSpan || containerHeight <= 0) return null;

      const span = context.activeSpan;
      const pixelsPerMinute = containerHeight / totalMinutes;
      const deltaMinutesRaw = context.deltaY / pixelsPerMinute;
      const deltaMinutes = Math.round(deltaMinutesRaw / timeIncrements) * timeIncrements;
      const originalStart = timeToMinutes(span.start_time);
      const duration = timeToMinutes(span.end_time) - originalStart;
      const newStart = originalStart + deltaMinutes;

      return {
         height: `${(duration / totalMinutes) * 100}%`,
         top: `${((newStart - startOffset) / totalMinutes) * 100}%`,
      };
   }, [context?.activeSpan, context?.deltaY, containerHeight, showGhost, startOffset, timeIncrements, totalMinutes]);

   return (
      <div
         ref={mergedRef}
         className={cn(
            "relative min-w-[100px] flex-1 touch-none border-e last:border-e-0",
            isDayDisabled && "bg-muted/30",
            context?.activeId && "z-10"
         )}
         onPointerDown={handlePointerDown}
      >
         {isDayDisabled ? (
            <div
               className="pointer-events-none absolute inset-0 z-20 bg-muted/10"
               style={{
                  backgroundImage:
                     "repeating-linear-gradient(45deg, transparent, transparent 5px, rgb(128 128 128 / 15%) 5px, rgb(128 128 128 / 15%) 10px)",
               }}
            />
         ) : null}

         {disabledEvents.map(disabledEvent => {
            const startMinutes = timeToMinutes(disabledEvent.start_time);
            const endMinutes = timeToMinutes(disabledEvent.end_time);
            const duration = endMinutes - startMinutes;

            return (
               <div
                  key={disabledEvent.id}
                  className="pointer-events-none absolute end-0 start-0 z-0 bg-muted/40"
                  style={{
                     backgroundImage:
                        "repeating-linear-gradient(45deg, transparent, transparent 5px, rgb(128 128 128 / 15%) 5px, rgb(128 128 128 / 15%) 10px)",
                     height: `${(duration / totalMinutes) * 100}%`,
                     top: `${((startMinutes - startOffset) / totalMinutes) * 100}%`,
                  }}
               />
            );
         })}

         {ghostStyle ? (
            <div
               className={cn(
                  "pointer-events-none absolute end-1 start-1 z-0 rounded-md border transition-all duration-100 ease-out",
                  context?.isDropValid ? "border-foreground/30 bg-foreground/20" : "border-destructive/50 bg-destructive/20"
               )}
               style={ghostStyle}
            />
         ) : null}

         {events.map(event => {
            const otherConstraints = sortedConstraints.filter(constraint => constraint.id !== event.id);
            const eventStart = timeToMinutes(event.start_time);
            const eventEnd = timeToMinutes(event.end_time);
            const previousItem = otherConstraints.filter(constraint => timeToMinutes(constraint.end_time) <= eventStart).pop();
            const nextItem = otherConstraints.find(constraint => timeToMinutes(constraint.start_time) >= eventEnd);
            const minStart = previousItem ? timeToMinutes(previousItem.end_time) : startOffset;
            const maxEnd = nextItem ? timeToMinutes(nextItem.start_time) : endTime * 60;
            const isDragging = context?.activeId === event.id;

            return (
               <DraggableTimeSpan
                  key={event.id}
                  span={event}
                  startTime={startTime}
                  endTime={endTime}
                  minStart={minStart}
                  maxEnd={maxEnd}
                  onResize={onResize}
                  onDelete={onDelete}
                  useAmPm={useAmPm}
                  timeIncrements={timeIncrements}
                  containerRef={containerRef}
                  isDragging={isDragging}
                  isLocked={isDayDisabled}
                  slotClassName={slotClassName}
                  slotVariant={slotVariant}
               />
            );
         })}

         {isCreating && creationStart !== null && currentMouseY !== null ? (
            <div
               className="pointer-events-none absolute end-0 start-0 z-20 mx-1 rounded border border-primary bg-primary/30"
               style={{
                  height: `${(Math.abs(currentMouseY - creationStart) / totalMinutes) * 100}%`,
                  top: `${((Math.min(creationStart, currentMouseY) - startOffset) / totalMinutes) * 100}%`,
               }}
            />
         ) : null}
      </div>
   );
}

interface DraggableTimeSpanProps {
   span: TimeSpan;
   startTime: number;
   endTime: number;
   minStart: number;
   maxEnd: number;
   onResize: (id: string, start: string, end: string, isComplete?: boolean) => void;
   onDelete: (id: string) => void;
   useAmPm: boolean;
   timeIncrements: number;
   containerRef: React.RefObject<HTMLDivElement | null>;
   isDragging?: boolean;
   isLocked?: boolean;
   slotClassName?: string;
   slotVariant?: "default" | "success" | "destructive";
}

function DraggableTimeSpan({
   span,
   startTime,
   endTime,
   minStart,
   maxEnd,
   onResize,
   onDelete,
   useAmPm,
   timeIncrements,
   containerRef,
   isDragging,
   isLocked = false,
   slotClassName = "bg-muted",
   slotVariant = "default",
}: DraggableTimeSpanProps) {
   const { attributes, listeners, setNodeRef, transform } = useDraggable({
      data: span,
      disabled: isLocked,
      id: span.id,
   });

   const startMinutes = timeToMinutes(span.start_time);
   const endMinutes = timeToMinutes(span.end_time);
   const totalMinutes = (endTime - startTime) * 60;
   const startOffset = startTime * 60;
   const durationMinutes = endMinutes - startMinutes;
   const style: React.CSSProperties = {
      cursor: isDragging ? "grabbing" : undefined,
      height: `${(durationMinutes / totalMinutes) * 100}%`,
      opacity: isLocked ? 0.6 : 1,
      top: `${((startMinutes - startOffset) / totalMinutes) * 100}%`,
      transform: isDragging && transform ? CSS.Translate.toString(transform) : undefined,
      zIndex: isDragging ? 40 : 1,
   };

   function handleResizeStart(event: React.PointerEvent, edge: "top" | "bottom") {
      if (isLocked) return;

      event.stopPropagation();
      event.preventDefault();

      const target = event.target as HTMLElement;
      target.setPointerCapture(event.pointerId);

      const initialY = event.clientY;
      const initialStart = startMinutes;
      const initialEnd = endMinutes;

      function handlePointerMove(pointerEvent: PointerEvent) {
         if (!containerRef.current) return;

         const containerHeight = containerRef.current.clientHeight;
         const pixelsPerMinute = containerHeight / totalMinutes;
         const deltaY = pointerEvent.clientY - initialY;
         const deltaMinutes = Math.round(deltaY / pixelsPerMinute / timeIncrements) * timeIncrements;

         if (deltaMinutes === 0) return;

         let newStart = initialStart;
         let newEnd = initialEnd;

         if (edge === "top") {
            newStart += deltaMinutes;
            if (newStart < minStart) newStart = minStart;
            if (newStart >= newEnd - timeIncrements) {
               newStart = newEnd - timeIncrements;
            }
         } else {
            newEnd += deltaMinutes;
            if (newEnd > maxEnd) newEnd = maxEnd;
            if (newEnd <= newStart + timeIncrements) {
               newEnd = newStart + timeIncrements;
            }
         }

         onResize(span.id, minutesToTime(newStart), minutesToTime(newEnd), false);
      }

      function handlePointerUp(pointerEvent: PointerEvent) {
         target.releasePointerCapture(pointerEvent.pointerId);

         if (containerRef.current) {
            const containerHeight = containerRef.current.clientHeight;
            const pixelsPerMinute = containerHeight / totalMinutes;
            const deltaY = pointerEvent.clientY - initialY;
            const deltaMinutes = Math.round(deltaY / pixelsPerMinute / timeIncrements) * timeIncrements;

            let newStart = initialStart;
            let newEnd = initialEnd;

            if (edge === "top") {
               newStart += deltaMinutes;
               if (newStart < minStart) newStart = minStart;
               if (newStart >= newEnd - timeIncrements) {
                  newStart = newEnd - timeIncrements;
               }
            } else {
               newEnd += deltaMinutes;
               if (newEnd > maxEnd) newEnd = maxEnd;
               if (newEnd <= newStart + timeIncrements) {
                  newEnd = newStart + timeIncrements;
               }
            }

            onResize(span.id, minutesToTime(newStart), minutesToTime(newEnd), true);
         }

         window.removeEventListener("pointermove", handlePointerMove);
         window.removeEventListener("pointerup", handlePointerUp);
      }

      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
   }

   const canResize = !isLocked;
   const slotVariantClassName =
      slotVariant === "success"
         ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"
         : slotVariant === "destructive"
           ? "border-red-300! bg-red-50! text-red-600! dark:border-red-800/80! dark:bg-red-950/30! dark:text-red-300!"
           : "";

   return (
      <div
         ref={setNodeRef}
         style={style}
         className={cn(
            "group absolute end-1 start-1 touch-none overflow-hidden rounded border p-3 text-xs shadow-sm",
            slotClassName,
            slotVariantClassName,
            isDragging && "shadow-lg",
            isLocked && "cursor-default border-dashed bg-muted/50 opacity-60"
         )}
      >
         {canResize ? (
            <div
               className="absolute top-0 end-0 start-0 z-10 -mt-2 h-4 cursor-row-resize"
               onPointerDown={event => handleResizeStart(event, "top")}
            />
         ) : null}
         <div className="absolute top-0 end-1 start-1 h-1 rounded-t-sm bg-transparent group-hover:bg-foreground/20" />

         <div
            className={cn("absolute inset-0 top-2 bottom-2 z-0", canResize ? "cursor-grab active:cursor-grabbing" : "cursor-default")}
            {...listeners}
            {...attributes}
         />

         <TimeSpanCard
            span={span}
            useAmPm={useAmPm}
            duration={durationMinutes / 60}
            onDelete={canResize ? () => onDelete(span.id) : undefined}
         />

         {canResize ? (
            <div
               className="absolute end-0 bottom-0 start-0 z-10 -mb-2 h-4 cursor-row-resize"
               onPointerDown={event => handleResizeStart(event, "bottom")}
            />
         ) : null}
         <div className="absolute end-1 bottom-0 start-1 h-1 rounded-b-sm bg-transparent group-hover:bg-foreground/20" />
      </div>
   );
}

function TimeSpanCard({
   span,
   useAmPm,
   duration,
   onDelete,
}: {
   span: TimeSpan;
   useAmPm: boolean;
   duration?: number;
   onDelete?: () => void;
}) {
   const calculatedDuration = duration ?? (timeToMinutes(span.end_time) - timeToMinutes(span.start_time)) / 60;

   return (
      <div className="timespan-inner-area pointer-events-none relative flex h-full flex-col justify-between text-inherit">
         <div className="flex flex-col gap-0.5 text-inherit">
            <p className="truncate text-[10px] font-medium opacity-75">{span.label ?? "Available slot"}</p>
            <p className="leading-none font-semibold">{formatDisplayTime(span.start_time, useAmPm)}</p>
            <div className="flex items-center gap-0.5">
               <Clock className="size-2" />
               <p className="text-[10px] opacity-80">{calculatedDuration.toFixed(1).replace(".0", "")}h</p>
            </div>
         </div>

         {onDelete ? (
            <Button
               variant="ghost"
               size="icon"
               className="pointer-events-auto absolute top-0 end-0 z-20 -mt-1 -me-1 size-5 hover:bg-foreground/5 dark:hover:bg-foreground/10"
               onPointerDown={event => {
                  event.stopPropagation();
               }}
               onClick={event => {
                  event.stopPropagation();
                  onDelete();
               }}
            >
               <X className="size-3" />
            </Button>
         ) : null}

         <div className="mt-auto flex flex-col gap-1 text-inherit">
            {!onDelete ? <Settings className="size-3 opacity-50" /> : null}
            <p className="leading-none font-semibold text-inherit!">{formatDisplayTime(span.end_time, useAmPm)}</p>
         </div>
      </div>
   );
}
