import React, { useState } from 'react';
import { Drawer } from 'vaul';
import { Check, MonitorSmartphone, Moon, Plus, RefreshCw, Sun, BookOpen, UserCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { CompassIcon } from '@/components/icons/AnimatedIcons';
import { Button, Badge } from '@/components/ui/primitives';
import type { LookId, ProfileStore } from '@/lib/types';

export function ProfileDrawer({
  open,
  onOpenChange,
  store,
  returnFocusRef,
  version,
  updatedAt,
  onCheckUpdate,
  onReplayTour,
  onSelectProfile,
  onAddProfile,
  onRenameProfile,
  onChangeLook,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  store: ProfileStore;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
  version?: string;
  updatedAt?: string;
  onCheckUpdate?: () => void;
  onReplayTour?: () => void;
  onSelectProfile: (id: string) => void;
  onAddProfile: (name: string) => void;
  onRenameProfile: (id: string, name: string) => void;
  onChangeLook: (look: LookId) => void;
}) {
  const active = store.profiles.find((p) => p.id === store.activeProfileId) || store.profiles[0];
  const [newName, setNewName] = useState('');
  const [renameVal, setRenameVal] = useState(active.name);

  React.useEffect(() => {
    setRenameVal(active.name);
  }, [active.id, active.name]);

  const looks: { id: LookId; name: string; desc: string; icon: React.ReactNode; swatch: string; ink: string }[] = [
    { id: 'field', name: '淺白', desc: 'Cleanroom 淺白', icon: <Sun className="size-4" />, swatch: '#0D7377', ink: '#FFFFFF' },
    { id: 'paper', name: '米紙', desc: 'Editorial 米紙', icon: <BookOpen className="size-4" />, swatch: '#B85D14', ink: '#FFFFFF' },
    { id: 'night', name: '深色', desc: 'Nightshift 深色', icon: <Moon className="size-4" />, swatch: '#2DD4BF', ink: '#071919' },
  ];

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameVal.trim()) return;
    onRenameProfile(active.id, renameVal);
    toast.success('已更新名稱', { id: 'profile-rename' });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddProfile(newName);
    setNewName('');
    toast.success('已新增並切換使用者', { id: 'profile-add' });
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]" />
        <Drawer.Content
          onCloseAutoFocus={(e) => {
            if (returnFocusRef?.current) {
              e.preventDefault();
              returnFocusRef.current.focus();
            }
          }}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[76dvh] w-full max-w-[520px] flex-col rounded-t-3xl border border-b-0 border-[var(--border)] bg-[var(--surface)] pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl focus:outline-none"
        >
          <div className="mx-auto mt-3 mb-1 h-1.5 w-11 shrink-0 rounded-full bg-[var(--border)]" />

          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-3">
            <div>
              <Drawer.Title className="text-[16px] font-semibold text-[var(--ink)]">
                使用者檔案與閱讀外觀
              </Drawer.Title>
              <Drawer.Description className="text-[12px] text-[var(--ink-2)]">
                每位學習者在本機裝置獨立保留進度、書籤與外觀
              </Drawer.Description>
            </div>
            <button
              type="button"
              data-vaul-no-drag
              onClick={() => onOpenChange(false)}
              aria-label="關閉選單"
              className="inline-flex min-h-[44px] min-w-[44px] size-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-2)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex flex-col gap-5 overflow-y-auto px-5 pt-4 pb-2 overscroll-contain">
            {/* Device Indicator */}
            <div className="flex items-center justify-between rounded-xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-[13px] text-[var(--ink-2)]">
              <span className="inline-flex items-center gap-2 font-medium text-[var(--ink)]">
                <MonitorSmartphone className="size-4 text-[var(--accent)]" />
                {store.deviceLabel}
              </span>
              <Badge variant="default">本機獨立儲存</Badge>
            </div>

            {/* Reader Theme Switcher */}
            <div data-vaul-no-drag className="flex flex-col gap-2">
              <div className="text-[13px] font-semibold text-[var(--ink-2)]">閱讀外觀主題</div>
              <div className="grid grid-cols-3 gap-2">
                {looks.map((lk) => {
                  const selected = active.data.look === lk.id;
                  return (
                    <button
                      key={lk.id}
                      type="button"
                      data-set-look={lk.id}
                      onClick={() => {
                        onChangeLook(lk.id);
                        toast.success(`已切換至「${lk.name}」外觀`, { id: 'look-change' });
                      }}
                      className={cn(
                        'flex min-h-[44px] flex-col items-center gap-1 rounded-2xl border p-3 text-center cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'
                      )}
                    >
                      <span
                        className="mb-0.5 inline-flex size-8 items-center justify-center rounded-full"
                        style={{ backgroundColor: lk.swatch, color: lk.ink }}
                      >
                        {lk.icon}
                      </span>
                      <span className="text-[13px] font-semibold">{lk.name}</span>
                      <span className="text-[11px] text-[var(--ink-2)]">{lk.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Profile List */}
            <div data-vaul-no-drag className="flex flex-col gap-2">
              <div className="text-[13px] font-semibold text-[var(--ink-2)]">切換本機學習者</div>
              <div className="flex flex-col gap-2">
                {store.profiles.map((p) => {
                  const isCur = p.id === active.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectProfile(p.id);
                        toast.success(`已切換為「${p.name}」`, { id: 'profile-switch' });
                      }}
                      className={cn(
                        'flex min-h-[44px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
                        isCur
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg)]'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-[#FFFFFF]"
                          style={{ backgroundColor: p.color }}
                        >
                          {p.name.slice(0, 1)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[14px] font-semibold text-[var(--ink)]">{p.name}</div>
                          <div className="truncate text-[12px] text-[var(--ink-2)] tabular-nums">
                            書籤 {p.data.bookmarks.length} 個 · 練習 {p.data.activeDays.length} 天
                          </div>
                        </div>
                      </div>
                      {isCur && <Check className="size-4 shrink-0 text-[var(--accent)]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rename Active User */}
            <form data-vaul-no-drag onSubmit={handleRenameSubmit} className="flex flex-col gap-2">
              <label htmlFor="rename-profile-input" className="text-[13px] font-semibold text-[var(--ink-2)]">
                重新命名目前使用者
              </label>
              <div className="flex gap-2">
                <input
                  id="rename-profile-input"
                  value={renameVal}
                  onChange={(e) => setRenameVal(e.target.value)}
                  enterKeyHint="done"
                  maxLength={16}
                  className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-[16px] text-[var(--ink)] placeholder:text-[var(--ink-2)]"
                />
                <Button type="submit" variant="secondary">
                  <UserCheck className="size-4" />
                  <span>儲存</span>
                </Button>
              </div>
            </form>

            {/* Add New User */}
            <form data-vaul-no-drag onSubmit={handleAddSubmit} className="flex flex-col gap-2">
              <label htmlFor="add-profile-input" className="text-[13px] font-semibold text-[var(--ink-2)]">
                新增另一位本機學習者
              </label>
              <div className="flex gap-2">
                <input
                  id="add-profile-input"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="例如：室友 / 小明"
                  enterKeyHint="done"
                  maxLength={16}
                  className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-[16px] text-[var(--ink)] placeholder:text-[var(--ink-2)]"
                />
                <Button type="submit" variant="primary">
                  <Plus className="size-4" />
                  <span>新增</span>
                </Button>
              </div>
            </form>

            {/* Replay Onboarding Tour */}
            {onReplayTour && (
              <div data-vaul-no-drag>
                <Button
                  type="button"
                  variant="soft"
                  className="w-full justify-start"
                  onClick={() => {
                    onOpenChange(false);
                    onReplayTour();
                  }}
                >
                  <CompassIcon size={18} active={false} />
                  <span>重播新手導覽（3 步快速認識功能）</span>
                </Button>
              </div>
            )}

            {/* Version & Check Update */}
            {onCheckUpdate && (
              <div
                data-vaul-no-drag
                className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-4"
              >
                <div>
                  <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                    教材版本 <span className="font-mono text-[var(--accent)] tabular-nums">v{version || '6.0.0'}</span>
                  </div>
                  {updatedAt && <div className="text-[12px] text-[var(--ink-2)]">更新：{updatedAt}</div>}
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={onCheckUpdate}>
                  <RefreshCw className="size-3.5" />
                  <span>檢查更新</span>
                </Button>
              </div>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
