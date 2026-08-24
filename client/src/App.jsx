import AppRoutes from './routes';
import { Toaster } from 'react-hot-toast';

const toastBaseStyle = {
  fontFamily: '"Roboto", system-ui, -apple-system, "Segoe UI", sans-serif',
  marginTop: '72px',
  borderRadius: '14px',
  padding: '14px 16px',
  fontSize: '0.875rem',
  lineHeight: 1.45,
  maxWidth: 'min(100vw - 1.5rem, 28rem)',
  boxShadow: '0 12px 40px -8px rgba(15, 23, 42, 0.12), 0 4px 12px -4px rgba(120, 53, 15, 0.06)',
};

function App() {
  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-center"
        gutter={10}
        toastOptions={{
          duration: 4500,
          style: {
            ...toastBaseStyle,
            background: '#ffffff',
            color: '#1c1917',
            border: '1px solid #e7e5e4',
          },
          success: {
            duration: 4000,
            iconTheme: {
              primary: '#059669',
              secondary: '#ffffff',
            },
            style: {
              ...toastBaseStyle,
              background: 'linear-gradient(180deg, #ecfdf5 0%, #f0fdf4 100%)',
              color: '#064e3b',
              border: '1px solid rgba(16, 185, 129, 0.35)',
            },
          },
          error: {
            duration: 6000,
            iconTheme: {
              primary: '#d97706',
              secondary: '#ffffff',
            },
            style: {
              ...toastBaseStyle,
              background: 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 55%, #fff7ed 100%)',
              color: '#422006',
              border: '1px solid rgba(217, 119, 6, 0.45)',
            },
          },
        }}
      />
    </>
  );
}

export default App;
