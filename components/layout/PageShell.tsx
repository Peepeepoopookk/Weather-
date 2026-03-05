import TopNav from './TopNav';
import Sidebar from './Sidebar';

interface PageShellProps {
    children: React.ReactNode;
}

export default function PageShell({ children }: PageShellProps) {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <TopNav />

            {/* Body: sidebar + main */}
            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar />

                {/* Main content area */}
                <main
                    style={{
                        flex: 1,
                        minWidth: 0,
                        padding: 'var(--space-6)',
                        maxWidth: '1440px',
                        margin: '0 auto',
                        width: '100%',
                        animation: 'fadeSlideUp 300ms cubic-bezier(0.16, 1, 0.3, 1) both',
                    }}
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
