import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import TigreFcNav from '@/components/tigre-fc/TigreFcNav';
import SubidaDeNivel from '@/components/tigre-fc/subida/SubidaDeNivel';
import BotaoDuda from '@/components/tigre-fc/ajuda/BotaoDuda';
import SincronizarNuvem from '@/components/tigre-fc/SincronizarNuvem';
import TransicaoTela from '@/components/tigre-fc/arena/TransicaoTela';
import SomGlobal from '@/components/tigre-fc/SomGlobal';
import PortaoLogin from '@/components/tigre-fc/PortaoLogin';
import CreditosTigreFc from '@/components/tigre-fc/CreditosTigreFc';
import BannerPatrocinado from '@/components/patrocinio/BannerPatrocinado';
import { AvisoXpDoDia } from '@/components/tigre-fc/jogador/XpDoDia';
import { CapturarConvite } from '@/components/tigre-fc/jogador/Convite';
import InstalarApp, { EntrarNoApp } from '@/components/tigre-fc/InstalarApp';
import { ConviteConectado } from '@/components/tigre-fc/conectado/MissaoConectado';

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function TigreFcLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden className="tfc-atmos"><i /></div>
      <TigreFcNav />
      {children}
      <BannerPatrocinado espaco="banner-tigre-fc" className="mx-auto mt-6 max-w-3xl px-5" />
      <CreditosTigreFc />
      <AvisoXpDoDia />
      <ConviteConectado />
      <CapturarConvite />
      <InstalarApp />
      <EntrarNoApp />
      <BotaoDuda />
      <SubidaDeNivel />
      <SincronizarNuvem />
      <TransicaoTela />
      <SomGlobal />
      <PortaoLogin />
    </>
  );
}
