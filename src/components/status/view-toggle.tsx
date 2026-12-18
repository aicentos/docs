import { LayoutGrid, AlignJustify } from 'lucide-react';

/** 两种展示方式：心跳条（Uptime Kuma 风格）、卡片 */
export const VIEW_MODES = [
  { key: 'heartbeat', label: '心跳条', icon: AlignJustify },
  { key: 'card', label: '卡片', icon: LayoutGrid },
] as const;

export type ViewMode = (typeof VIEW_MODES)[number]['key'];

type Props = {
  value: ViewMode;
  /**
   * 切换回调。命名为 onSelect 而不是 onChange —— Next 会把从服务端组件传入的
   * 函数属性当作 Server Action 校验，onChange 这种内置事件名会直接报错。
   */
  onSelect: (next: ViewMode) => void;
};

/**
 * 展示方式切换。
 *
 * 移动端也显示文字标签：只留图标时用户看不出「心跳条」是什么，
 * 三个图标（列表/网格/横线）辨识度太低。
 */
export function ViewToggle({ value, onSelect }: Props) {
  return (
    <div className="inline-flex shrink-0 rounded-lg border border-fd-border bg-fd-card p-0.5">
      {VIEW_MODES.map((mode) => {
        const Icon = mode.icon;
        const active = value === mode.key;
        return (
          <button
            key={mode.key}
            type="button"
            onClick={() => onSelect(mode.key)}
            aria-pressed={active}
            aria-label={mode.label}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none sm:px-2.5 sm:py-1 ${
              active
                ? 'bg-fd-primary text-fd-primary-foreground'
                : 'text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground'
            }`}
          >
            <Icon aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="hidden min-[420px]:inline">{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
}
