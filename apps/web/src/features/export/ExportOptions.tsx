import { Checkbox } from '../../ui/Checkbox';
import { Segmented } from '../../ui/Segmented';
import styles from './Export.module.css';
import { controlFits, OPTION_CONTROLS } from './targetInfo';

interface ExportOptionsProps {
  defaults: object;
  values: Record<string, unknown>;
  onChange: (values: Record<string, unknown>) => void;
}

/** One control per option we know. Options we do not know stay at their default and stay hidden. */
export function ExportOptions({ defaults, values, onChange }: ExportOptionsProps) {
  const shown = Object.entries(defaults).flatMap(([key, fallback]) => {
    const control = OPTION_CONTROLS[key];
    return control && controlFits(control, fallback) ? [{ key, control, fallback }] : [];
  });
  if (shown.length === 0) return null;

  return (
    <div className={styles.options}>
      {shown.map(({ key, control, fallback }) => {
        const value = values[key] ?? fallback;
        if (control.kind === 'toggle') {
          return (
            <Checkbox
              key={key}
              label={control.label}
              checked={value === true}
              onChange={(checked) => onChange({ ...values, [key]: checked })}
            />
          );
        }
        return (
          <div key={key} className={styles.option}>
            <Segmented
              legend={control.label}
              options={control.choices}
              value={String(value)}
              onChange={(next) => onChange({ ...values, [key]: next })}
            />
            {control.hint && <p className={styles.help}>{control.hint}</p>}
          </div>
        );
      })}
    </div>
  );
}
