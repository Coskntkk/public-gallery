import type { Metadata } from 'next';
import Create from '@/components/Create/Create';

export const metadata: Metadata = {
    title: 'Create',
    description: 'Draw your own 16x16 pixel art and post it to the gallery.',
};

export default function CreatePage() {
    return <Create />;
}
