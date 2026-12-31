import { Link } from '@inertiajs/react';
import Icon, { type IconName } from '@/Components/atoms/Icon';
import Pill from '@/Components/atoms/Pill';
import type { AppNotification } from '@/types';
import { formatDateTime } from '@/utils/format';

const TYPE_ICONS: Record<AppNotification['type'], IconName> = {
    submission: 'code',
    clarification: 'bell',
    contest: 'trophy',
};

const TONE_BADGES: Record<AppNotification['tone'], string> = {
    emerald: 'bg-[#E9F8ED] text-[#0A7A22]',
    cobalt: 'bg-[#EAF2FF] text-[#125AD6]',
    magenta: 'bg-[#FCE7F3] text-[#DC1F72]',
};

function NotificationRow({
    item,
    unread,
    onClose,
}: {
    item: AppNotification;
    unread: boolean;
    onClose: () => void;
}) {
    return (
        <Link
            href={item.href}
            onClick={onClose}
            className={`flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-[#F6F7F9] ${unread ? 'bg-[#F8FAFC]' : ''}`}
        >
            <span className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${TONE_BADGES[item.tone]}`}>
                <Icon name={TYPE_ICONS[item.type]} className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-[#141416]">{item.title}</span>
                    {unread && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1A76FF]" />}
                </div>
                <div className="mt-0.5 text-[11px] text-[#4C4C4C]">{item.detail}</div>
                {item.time && (
                    <div className="mt-1 text-[10px] text-[#767A82] tabular-kpi">{formatDateTime(item.time)}</div>
                )}
            </div>
        </Link>
    );
}

export default function NotificationPopover({
    notifications,
    unreadIds,
    username,
    onMarkAllRead,
    onClose,
}: {
    notifications: AppNotification[];
    unreadIds: ReadonlySet<string>;
    username: string;
    onMarkAllRead: () => void;
    onClose: () => void;
}) {
    return (
        <div
            role="dialog"
            aria-label="Notifikasi"
            className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-[#EAECEF] bg-white p-3.5 shadow-lg"
        >
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#EAECEF] pb-2.5">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#141416]">Notifikasi</span>
                    {unreadIds.size > 0 && <Pill tone="cobalt" className="!px-2 !py-0.5 !text-[10px]">{unreadIds.size}</Pill>}
                </div>
                {unreadIds.size > 0 && (
                    <button type="button" onClick={onMarkAllRead} className="text-[11px] font-medium text-[#1A76FF] hover:underline">
                        Tandai dibaca
                    </button>
                )}
            </div>

            {notifications.length === 0 ? (
                <div className="rounded-xl bg-[#F6F7F9] px-3 py-5 text-center text-xs text-[#767A82]">
                    Belum ada notifikasi baru.
                </div>
            ) : (
                <div className="max-h-72 space-y-1 overflow-y-auto">
                    {notifications.map((item) => (
                        <NotificationRow
                            key={item.id}
                            item={item}
                            unread={unreadIds.has(item.id)}
                            onClose={onClose}
                        />
                    ))}
                </div>
            )}

            <div className="mt-2.5 border-t border-[#EAECEF] pt-2.5 text-center">
                <Link
                    href={`/submissions?username=${username}`}
                    onClick={onClose}
                    className="block rounded-xl py-1.5 text-[11px] font-medium text-[#4C4C4C] hover:bg-[#F6F7F9] hover:text-[#141416]"
                >
                    Lihat Semua Aktivitas
                </Link>
            </div>
        </div>
    );
}
