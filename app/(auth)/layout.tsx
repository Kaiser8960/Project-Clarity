export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-surface)',
        padding: '20px',
      }}
    >
      <div style={{ position: 'relative', width: '100%', maxWidth: '420px' }}>
        {children}
      </div>
    </div>
  );
}
