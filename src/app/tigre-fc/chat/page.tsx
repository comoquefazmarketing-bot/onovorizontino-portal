// A "Resenha do Tigre" (chat da temporada 2026) usava o login antigo e foi desligada. O endereço leva ao hub.
import { redirect } from 'next/navigation';

export default function Page() {
  redirect('/tigre-fc');
}
