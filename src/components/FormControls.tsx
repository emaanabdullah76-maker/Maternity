import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { translateOption } from '../data/translations';

interface SectionCardProps {
  icon: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({ icon, title, action, children }) => (
  <section className="w-full bg-surface border border-border rounded-lg p-4 sm:p-6 shadow-sm flex flex-col gap-4">
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
      <div className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-sm bg-primary-soft text-on-primary-soft inline-flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {icon}
          </span>
        </span>
        <h2 className="font-title text-title-md text-on-surface">{title}</h2>
      </div>
      {action}
    </header>
    {children}
  </section>
);

interface PillOption<T extends string> {
  value: T;
  label: string;
  isDangerWhenActive?: boolean;
}

interface PillGroupProps<T extends string> {
  ariaLabel: string;
  value: T;
  options: PillOption<T>[];
  onChange: (val: T) => void;
  size?: 'sm' | 'md';
}

export function PillGroup<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
  size = 'md',
}: PillGroupProps<T>) {
  const paddingClass =
    size === 'sm' ? 'min-h-[34px] px-3 py-1 text-label-sm' : 'min-h-[38px] px-3.5 py-1.5 text-label-md';
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = value === opt.value;
        const activeClasses = opt.isDangerWhenActive
          ? 'border-alert-border bg-alert-bg text-alert-text'
          : 'border-primary bg-primary-soft text-on-primary-soft';
        const inactiveClasses = opt.isDangerWhenActive
          ? 'border-border bg-surface-input text-on-surface hover:border-alert-border'
          : 'border-border bg-surface-input text-on-surface hover:border-primary';

        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${paddingClass} rounded-full border font-label transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              active ? activeClasses : inactiveClasses
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: 'text' | 'number';
  inputMode?: 'numeric' | 'text';
  mono?: boolean;
  min?: number;
  max?: number;
  step?: string;
  colSpan2?: boolean;
  required?: boolean;
  error?: string;
}

export const TextField: React.FC<TextFieldProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  inputMode,
  mono = false,
  min,
  max,
  step,
  colSpan2 = false,
  required = false,
  error,
}) => (
  <div className={`${colSpan2 ? 'sm:col-span-2 ' : ''}flex flex-col gap-1`}>
    <label htmlFor={id} className="font-label text-label-md text-on-surface">
      {label}
      {required && (
        <span className="text-required ml-0.5" aria-hidden="true">
          *
        </span>
      )}
    </label>
    <input
      id={id}
      type={type}
      inputMode={inputMode}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full rounded-sm border px-3.5 py-2.5 text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors ${
        mono ? 'font-mono text-mono-sm tabular-nums' : 'font-body text-body-md'
      } ${error ? 'border-required bg-alert-bg' : 'border-border bg-surface-input'}`}
    />
    {error && <p className="font-body text-body-sm text-required">{error}</p>}
  </div>
);

interface CheckboxChipGridProps {
  options: string[];
  selected: string[];
  onToggle: (item: string) => void;
  highlightVariant?: 'sky' | 'alert';
}

export const CheckboxChipGrid: React.FC<CheckboxChipGridProps> = ({
  options,
  selected,
  onToggle,
  highlightVariant = 'sky',
}) => {
  const language = useLanguage();
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((option) => {
        const checked = selected.includes(option);
        const checkedClass =
          highlightVariant === 'alert'
            ? 'border-alert-border bg-alert-bg'
            : 'border-primary bg-primary-soft/50';
        return (
          <label
            key={option}
            className={`flex items-start gap-2 p-2.5 rounded-sm border text-on-surface cursor-pointer hover:border-primary transition-colors duration-150 ${
              checked ? checkedClass : 'border-border bg-surface-input'
            }`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggle(option)}
              className="mt-0.5 rounded border-border text-primary focus:ring-primary"
            />
            <span className="font-label text-label-sm text-on-surface min-w-0 break-words">
              {translateOption(option, language)}
            </span>
          </label>
        );
      })}
    </div>
  );
};
