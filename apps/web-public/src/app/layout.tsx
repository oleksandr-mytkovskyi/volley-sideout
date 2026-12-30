import '@mantine/core/styles.css';

import { MantineProvider, mantineHtmlProps } from '@mantine/core';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'volley-sideout',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk" {...mantineHtmlProps}>
      <body>
        <MantineProvider forceColorScheme="light">{children}</MantineProvider>
      </body>
    </html>
  );
}
