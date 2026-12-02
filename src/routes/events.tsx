import { createFileRoute } from '@tanstack/react-router';
import { ContentPage } from '@/components/hotel/content-page';
import { pageHead } from '@/lib/hotel-pages';
export const Route = createFileRoute('/events')({ head:()=>pageHead('events'), component:Page });
function Page() { return <ContentPage page="events"/>; }
