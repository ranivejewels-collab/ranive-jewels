import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

export function AnnouncementBar() {
  const { settings } = useStore();

  if (!settings?.announcementBar?.enabled || !settings.announcementBar.text) {
    return null;
  }

  const content = (
    <p className="truncate text-[11px] font-medium uppercase tracking-[0.16em] text-ranive-ivory sm:text-xs">
      {settings.announcementBar.text}
    </p>
  );

  return (
    <div className="bg-ranive-dark px-4 py-2 text-center">
      {settings.announcementBar.link ? (
        <Link
          to={settings.announcementBar.link}
          className="inline-block transition-opacity hover:opacity-85"
        >
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}
