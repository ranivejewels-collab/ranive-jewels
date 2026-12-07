import { Outlet } from 'react-router-dom';
import { AnnouncementBar } from './AnnouncementBar';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { Footer } from './Footer';
import { Header } from './Header';

export function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ranive-ivory text-ranive-text">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
