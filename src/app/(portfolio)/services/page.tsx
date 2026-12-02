import type { Metadata } from 'next';
import { ServicesLandingClient } from '@/components/services/ServicesLandingClient';

export const metadata: Metadata = {
  title: 'Páginas Web y Chatbots de WhatsApp para Negocios',
  description:
    'Desarrollo de páginas web comerciales, chatbots de WhatsApp y web con IA, e integración directa a tu POS, cocina o sistema de pedidos para dark kitchens y PyMEs.',
  openGraph: {
    title: 'Páginas Web y Chatbots de WhatsApp | Enrique Vázquez',
    description:
      'Sitios web, chatbots de WhatsApp y web, e integración directa a tus sistemas para registrar pedidos automáticamente sin comisiones.',
    url: 'https://enriquevazquez.me/services',
    siteName: 'Enrique Vázquez',
    type: 'website',
    locale: 'es_MX',
    images: [
      {
        url: '/services/hero-dark-kitchen.jpg',
        width: 1376,
        height: 768,
        alt: 'Ilustración pixel art de una dark kitchen recibiendo pedidos desde WhatsApp directo a cocina',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Páginas Web y Chatbots de WhatsApp | Enrique Vázquez',
    description:
      'Sitios web y asistentes de WhatsApp conectados directo a tu cocina, POS o sistema interno.',
    images: ['/services/hero-dark-kitchen.jpg'],
  },
  alternates: {
    canonical: 'https://enriquevazquez.me/services',
  },
};

export default function ServicesPage() {
  return <ServicesLandingClient />;
}
