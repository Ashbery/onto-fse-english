import React, { useState } from 'react';
import { Drawer } from 'vaul';
import { Check, MonitorSmartphone, Moon, Plus, Sun, BookOpen, UserCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Button, Badge } from '@/components/ui/primitives';
import type { LookId, ProfileStore } from '@/lib/types';

export function ProfileDrawer({
  open,
  onOpenChange,
  store,
  onSelectProfile,
  onAddProfile,
  onRenameProfile,
  onChangeLook,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  store: ProfileStore;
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

  const looks: { id: LookId; name: string; desc: string; icon: React.ReactNode; swatch: string }[] = [
    { id: 'field', name: '無塵室白', desc: '高清晰青白', icon: <Sun className="size-4" />, swatch: '#0D7377' },
    { id: 'paper', name: '護眼紙本', desc: '溫潤低反光', icon: <BookOpen className="size-4" />, swatch: '#B85D14' },
    { id: 'night', name: '深夜暗色', desc: 'AAA 低眩光', icon: <Moon className="size-4" />, swatch: '#2DD4BF' },
  ];

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]" />
        <Drawer.Content
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[86dvh] w-full max-w-[520px] flex-col rounded-t-3xl border border-b-0 border-[var(--border)] bg-[var(--surface)] shadow-2xl focus:outline-none"
        >
          <div className="mx-auto mt-3 mb-1 h-1.5 w-11 shrink-0 rounded-full bg-[var(--border)]" />

          <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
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
              onClick={() => onOpenChange(false)}
              aria-label="關閉選單"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-2)] cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex flex-col gap-5 overflow-y-auto px-5 pt-4 pb-[calc(24px+env(safe-area-inset-bottom,0px))] overscroll-contain">
            {/* Device Indicator */}
            <div className="flex items-center justify-between rounded-xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-[13px] text-[var(--ink-2)]">
              <span className="inline-flex items-center gap-2 font-medium text-[var(--ink)]">
                <MonitorSmartphone className="size-4 text-[var(--accent)]" />
                {store.deviceLabel}
              </span>
              <Badge variant="default">本機獨立儲存</Badge>
            </div>

            {/* Reader Theme Switcher */}
            <div className="flex flex-col gap-2">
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
                        toast.success(`已切換至「${lk.name}」外觀`);
                      }}
                      className={cn(
                        'flex flex-col items-center gap-1 rounded-2xl border p-3 text-center cursor-pointer transition-colors btn-3d-surface',
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'
                      )}
                    >
                      <span
                        className="mb-0.5 inline-flex size-8 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: lk.swatch }}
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
            <div className="flex flex-col gap-2">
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
                        toast.success(`已切換為「${p.name}」`);
                      }}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left cursor-pointer transition-colors',
                        isCur
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg)]'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                          style={{ backgroundColor: p.color }}
                        >
                          {p.name.slice(0, 1)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[14px] font-semibold text-[var(--ink)]">{p.name}</div>
                          <div className="truncate text-[12px] text-[var(--ink-2)]">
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
            <div className="flex flex-col gap-2">
              <label htmlFor="rename-profile-input" className="text-[13px] font-semibold text-[var(--ink-2)]">
                重新命名目前使用者
              </label>
              <div className="flex gap-2">
                <input
                  id="rename-profile-input"
                  value={renameVal}
                  onChange={(e) => setRenameVal(e.target.value)}
                  maxLength={16}
                  className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-[16px] text-[var(--ink)]"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    if (!renameVal.trim()) return;
                    onRenameProfile(active.id, renameVal);
                    toast.success('已更新名稱');
                  }}
                >
                  <UserCheck className="size-4" />
                  <span>儲存</span>
                </Button>
              </div>
            </div>

            {/* Add New User */}
            <div className="flex flex-col gap-2">
              <label htmlFor="add-profile-input" className="text-[13px] font-semibold text-[var(--ink-2)]">
                新增另一位本機學習者
              </label>
              <div className="flex gap-2">
                <input
                  id="add-profile-input"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="例如：室友 / 小明"
                  maxLength={16}
                  className="min-h-[44px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-[16px] text-[var(--ink)]"
                />
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => {
                    if (!newName.trim()) return;
                    onAddProfile(newName);
                    setNewName('');
                    toast.success('已新增並切換使用者');
                  }}
                >
                  <Plus className="size-4" />
                  <span>新增</span>
                </Button>
              </div>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
