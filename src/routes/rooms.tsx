import { createFileRoute } from '@tanstack/react-router';
import { ContentPage } from '@/components/hotel/content-page';
import { pageHead } from '@/lib/hotel-pages';
export const Route = createFileRoute('/rooms')({ head:()=>pageHead('rooms'), component:Page });
function Page() { return <ContentPage page="rooms"/>; }
