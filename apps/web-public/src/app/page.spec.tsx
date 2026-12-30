import { MantineProvider } from '@mantine/core';
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import HomePage from './page';

it('renders the heading on the server', () => {
  const html = renderToString(
    <MantineProvider>
      <HomePage />
    </MantineProvider>,
  );

  expect(html).toMatch(/<h1[^>]*>volley-sideout<\/h1>/);
});
