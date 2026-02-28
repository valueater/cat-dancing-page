export default function Layout({ children }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      gap: '32px',
    }}>
      <h1 style={{
        color: '#fff',
        fontSize: 'clamp(1.5rem, 5vw, 2.5rem)',
        textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
        textAlign: 'center',
      }}>
        Dancing Cat
      </h1>
      {children}
    </div>
  );
}
