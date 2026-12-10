import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { UI_STRINGS } from '../data/translations';

interface CalendarDatePickerProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  colSpan2?: boolean;
  compact?: boolean;
  surfaceWhite?: boolean;
  allowFreeText?: boolean;
  includeTime?: boolean;
  popoverAlign?: 'start' | 'end';
}

function extractDateFromValue(val: string): Date | null {
  const match = /(\d{2})\/(\d{2})\/(\d{4})/.exec(val.trim());
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10) - 1;
  const year = parseInt(match[3], 10);
  const d = new Date(year, month, day);
  if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) {
    return d;
  }
  return null;
}

function formatDmy(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function extractTimeFromValue(val: string): string {
  const match = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(val);
  if (!match) return '09:30';
  let hour = parseInt(match[1], 10);
  const min = match[2];
  const ampm = match[3].toUpperCase();
  if (ampm === 'PM' && hour < 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${min}`;
}

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr || '9', 10);
  const m = mStr || '30';
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${m} ${ampm}`;
}

export const CalendarDatePicker: React.FC<CalendarDatePickerProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = 'DD/MM/YYYY',
  ariaLabel,
  colSpan2 = false,
  compact = false,
  surfaceWhite = false,
  allowFreeText = false,
  includeTime = false,
  popoverAlign = 'start',
}) => {
  const language = useLanguage();
  const t = UI_STRINGS[language];
  const months = useMemo(() => t.months.split(','), [t.months]);
  const weekdays = useMemo(() => t.weekdays.split(','), [t.weekdays]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const selectedDate = useMemo(() => extractDateFromValue(value), [value]);
  const today = useMemo(() => new Date(), []);

  const [viewYear, setViewYear] = useState<number>(
    () => selectedDate?.getFullYear() ?? today.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(
    () => selectedDate?.getMonth() ?? today.getMonth()
  );
  const [time24, setTime24] = useState<string>(() => extractTimeFromValue(value));

  useEffect(() => {
    if (open) {
      const parsed = extractDateFromValue(value);
      setViewYear(parsed?.getFullYear() ?? today.getFullYear());
      setViewMonth(parsed?.getMonth() ?? today.getMonth());
      if (includeTime) {
        setTime24(extractTimeFromValue(value));
      }
    }
  }, [open, value, today, includeTime]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { date: Date; inCurrentMonth: boolean }[] = [];

    for (let i = startWeekday - 1; i >= 0; i--) {
      cells.push({
        date: new Date(viewYear, viewMonth - 1, daysInPrevMonth - i),
        inCurrentMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        date: new Date(viewYear, viewMonth, d),
        inCurrentMonth: true,
      });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({
        date: new Date(viewYear, viewMonth + 1, d),
        inCurrentMonth: false,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const yearsList = useMemo(() => {
    const arr: number[] = [];
    for (let y = 1940; y <= 2035; y++) {
      arr.push(y);
    }
    return arr;
  }, []);

  const commitDate = (d: Date, keepOpen = false) => {
    const formatted = formatDmy(d);
    if (includeTime) {
      onChange(`${formatted} · ${formatTime12h(time24)}`);
    } else if (allowFreeText && value.trim() && !/^\d{2}\/\d{2}\/\d{4}$/.test(value.trim())) {
      if (/(\d{2}\/\d{2}\/\d{4})/.test(value)) {
        onChange(value.replace(/\d{2}\/\d{2}\/\d{4}/, formatted));
      } else {
        onChange(`${value.trim()} · ${formatted}`);
      }
    } else {
      onChange(formatted);
    }
    if (!keepOpen) {
      setOpen(false);
    }
  };

  const handleTimeChange = (newTime24: string) => {
    setTime24(newTime24);
    const baseDate = selectedDate ?? today;
    onChange(`${formatDmy(baseDate)} · ${formatTime12h(newTime24)}`);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const inputBgClass = surfaceWhite ? 'bg-surface' : 'bg-surface-input';
  const inputSizingClass = compact
    ? 'px-2.5 py-1.5 pe-8 text-body-sm'
    : 'px-3.5 py-2.5 pe-10 text-mono-sm';

  return (
    <div
      ref={containerRef}
      className={`${colSpan2 ? 'sm:col-span-2 ' : ''}relative flex flex-col gap-1`}
    >
      {label && (
        <label htmlFor={id} className="font-label text-label-md text-on-surface">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          id={id}
          type="text"
          readOnly={!allowFreeText}
          value={value}
          onChange={allowFreeText ? (e) => onChange(e.target.value) : undefined}
          onClick={!allowFreeText ? () => setOpen((prev) => !prev) : undefined}
          placeholder={placeholder}
          aria-label={ariaLabel || label || placeholder}
          className={`w-full rounded-sm border border-border ${inputBgClass} ${inputSizingClass} ${
            allowFreeText ? 'font-body' : 'font-mono tabular-nums cursor-pointer'
          } text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors`}
        />
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={`Open calendar for ${label || ariaLabel || 'date'}`}
          aria-expanded={open}
          className="absolute end-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-sm inline-flex items-center justify-center text-primary hover:bg-primary-soft transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            calendar_month
          </span>
        </button>
      </div>

      {open && (
        <div
          dir={language === 'ku' ? 'rtl' : 'ltr'}
          role="dialog"
          aria-label="Calendar date picker"
          className={`absolute top-full mt-1.5 z-50 w-72 max-w-[calc(100vw-2.5rem)] rounded-md border border-border bg-surface p-3 shadow-xl ${
            popoverAlign === 'end' ? 'end-0' : 'start-0'
          }`}
        >
          {/* Calendar Header: Month & Year Selectors */}
          <div className="flex items-center justify-between gap-1.5 mb-2.5" dir="ltr">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="w-8 h-8 rounded-sm border border-border bg-surface-input text-on-surface hover:border-primary hover:bg-primary-soft/50 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_left
              </span>
            </button>

            <div className="flex items-center gap-1 min-w-0 flex-1">
              <select
                aria-label="Select month"
                value={viewMonth}
                onChange={(e) => setViewMonth(parseInt(e.target.value, 10))}
                className="flex-1 min-w-0 rounded-sm border border-border bg-surface-input px-1.5 py-1 font-label text-label-sm font-semibold text-on-surface focus:border-primary focus:outline-none cursor-pointer"
              >
                {months.map((m, idx) => (
                  <option key={m} value={idx}>
                    {language === 'ku' ? m : m.slice(0, 3)}
                  </option>
                ))}
              </select>
              <select
                aria-label="Select year"
                value={viewYear}
                onChange={(e) => setViewYear(parseInt(e.target.value, 10))}
                className="w-[70px] rounded-sm border border-border bg-surface-input px-1.5 py-1 font-mono text-label-sm font-semibold text-on-surface tabular-nums focus:border-primary focus:outline-none cursor-pointer"
              >
                {yearsList.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="w-8 h-8 rounded-sm border border-border bg-surface-input text-on-surface hover:border-primary hover:bg-primary-soft/50 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-0.5 mb-1 text-center">
            {weekdays.map((day) => (
              <span
                key={day}
                className="font-label text-[11px] font-semibold text-on-surface-muted py-1"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {calendarDays.map(({ date, inCurrentMonth }) => {
              const isSelected = selectedDate ? isSameDay(date, selectedDate) : false;
              const isToday = isSameDay(date, today);
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  onClick={() => commitDate(date, includeTime)}
                  className={`h-8 rounded-sm font-mono text-[12px] tabular-nums inline-flex items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-on-primary font-semibold'
                      : isToday
                      ? 'border border-primary/60 bg-primary-soft/40 text-primary font-semibold'
                      : inCurrentMonth
                      ? 'text-on-surface hover:bg-primary-soft/50'
                      : 'text-on-surface-muted/45 hover:bg-surface-input'
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {/* Optional Time Selector (for Sign-Off Date & Time) */}
          {includeTime && (
            <div className="mt-2.5 pt-2.5 border-t border-border flex items-center justify-between gap-2">
              <span className="font-label text-label-sm font-semibold text-on-surface-muted">
                {t.calTime}
              </span>
              <input
                type="time"
                value={time24}
                onChange={(e) => handleTimeChange(e.target.value)}
                aria-label="Select time"
                className="rounded-sm border border-border bg-surface-input px-2 py-1 font-mono text-label-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
          )}

          {/* Calendar Footer */}
          <div className="mt-2.5 pt-2 border-t border-border flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => commitDate(today, includeTime)}
              className="px-2.5 py-1 rounded-sm bg-primary-soft text-on-primary-soft font-label text-label-sm font-semibold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
            >
              {t.calToday}
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className="px-2.5 py-1 rounded-sm border border-border text-on-surface-muted font-label text-label-sm hover:text-on-surface hover:bg-surface-input transition-colors cursor-pointer"
              >
                {t.calClear}
              </button>
              {includeTime && (
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-2.5 py-1 rounded-sm bg-primary text-on-primary font-label text-label-sm font-semibold hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  {t.calDone}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
