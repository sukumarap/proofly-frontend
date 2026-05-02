"use client";

import * as React from "react";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DateTimePickerProps {
  value: string; // ISO or local datetime string
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}

/**
 * A consolidated DateTimePicker that handles date and time in a single conceptual field.
 * In a full implementation, this would use a Popover with a Calendar and Time selector.
 * For this version, we provide a clean, single-input interface that bridges to the ISO format.
 */
export function DateTimePicker({ value, onChange, className, placeholder }: DateTimePickerProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Bridge the incoming value to the format needed by datetime-local (yyyy-MM-ddThh:mm)
  const formatToInput = (val: string) => {
    if (!val) return "";
    const date = new Date(val);
    if (isNaN(date.getTime())) return "";
    
    const pad = (n: number) => n.toString().padStart(2, "0");
    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const min = pad(date.getMinutes());
    
    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  };

  const [localValue, setLocalValue] = React.useState(formatToInput(value));

  React.useEffect(() => {
    setLocalValue(formatToInput(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setLocalValue(newVal);
    
    if (!newVal) {
      onChange("");
      return;
    }

    const date = new Date(newVal);
    if (!isNaN(date.getTime())) {
      onChange(date.toISOString());
    }
  };

  const openNativePicker = () => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    if (typeof input.showPicker === "function") {
      input.showPicker();
    }
  };

  return (
    <div className={cn("relative", className)}>
      <Input
        ref={inputRef}
        type="datetime-local"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="pr-16 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-0"
      />
      <button
        type="button"
        onClick={openNativePicker}
        className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-muted-foreground/80 hover:bg-muted hover:text-foreground"
        aria-label="Select event date and time"
      >
        <CalendarIcon className="h-4 w-4" />
        <Clock className="h-4 w-4" />
      </button>
    </div>
  );
}
