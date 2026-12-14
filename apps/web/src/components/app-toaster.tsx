'use client';

import { Toaster } from 'react-hot-toast';

export default function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          borderRadius: '14px',
          background: '#1A1A1A',
          color: '#F7F3EE',
          border: '1px solid rgba(201,162,39,0.35)',
          fontSize: '14px',
          padding: '12px 14px',
        },
        success: {
          iconTheme: { primary: '#C9A227', secondary: '#1A1A1A' },
        },
        error: {
          iconTheme: { primary: '#E57373', secondary: '#1A1A1A' },
        },
      }}
    />
  );
}
