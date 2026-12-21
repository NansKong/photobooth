import type { ReactNode } from 'react';
import './film.css';

export default function RoomLayout({ children }: { children: ReactNode }) {
  return <div className="film-room">{children}</div>;
}
