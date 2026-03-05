import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Map View | Global Climate Dashboard',
    description: 'Interactive temperature and precipitation map view.',
};

export default function MapLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
