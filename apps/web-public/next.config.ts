import type { NextConfig } from 'next';
import { join } from 'node:path';

const workspaceRoot = join(import.meta.dirname, '../..');

const nextConfig: NextConfig = {
  outputFileTracingRoot: workspaceRoot,
  turbopack: { root: workspaceRoot },
};

export default nextConfig;
