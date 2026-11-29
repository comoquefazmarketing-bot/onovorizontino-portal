import type { Metadata } from 'next';
import AdminTigreFc from '@/components/tigre-fc/admin/AdminTigreFc';

export const metadata: Metadata = { title: 'Admin | Tigre FC', robots: { index: false, follow: false } };

export default function Page() {
  return <AdminTigreFc />;
}
