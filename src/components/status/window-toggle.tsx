import { HISTORY_WINDOWS, type HistoryWindowKey } from '@/lib/status';

type Props = {
  value: HistoryWindowKey;
  /**
   * 切换回调。命名为 onSelect 而不是 onChange —— Next 会把从服务端组件传入的
   * 函数属性当作 Server Action 校验，onChange 这种内置事件名会直接报错。
   */
  onSelect: (next: HistoryWindowKey) => void;
  note?: string | null;
};

/** 历史时间窗切换按钮组 */
export function WindowToggle({ value, onSelect, note }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-lg border border-fd-border bg-fd-card p-0.5">
        {HISTORY_WINDOWS.map((w) => (
          <button
            key={w.key}
            type="button"
            onClick={() => onSelect(w.key)}
            aria-pressed={value === w.key}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none ${
              value === w.key
                ? 'bg-fd-primary text-fd-primary-foreground'
                : 'text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground'
            }`}
          >
            {w.label}
          </button>
        ))}
      </div>
      {note && <span className="text-xs text-fd-muted-foreground">{note}</span>}
    </div>
  );
}
