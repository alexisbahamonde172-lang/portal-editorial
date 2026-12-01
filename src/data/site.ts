import { withBase } from '../lib/navigation';

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  locale: string;
}

export const SITE_CONFIG: SiteConfig = {
  name: 'Kernel & Red',
  shortName: 'KR',
  tagline: 'Informática, redes, sistemas Linux y arquitectura en producción.',
  description:
    'Portal técnico de Informática y Sistemas sobre redes e infraestructura, administración Linux, bases de datos, ciberseguridad y desarrollo web moderno.',
  locale: 'es',
};

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Inicio', href: withBase('/') },
  { label: 'Series', href: withBase('/series') },
  { label: 'Autores', href: withBase('/autores') },
];
