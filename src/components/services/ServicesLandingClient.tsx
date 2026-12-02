'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  businessScenarios,
  businessTypeOptions,
  integrationLayers,
  servicePackages,
  type SimulatorMessage,
  type SimulatorSystemRecord,
} from '@/data/servicesContent';

function PixelCubeIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="4" y="1" width="8" height="2" fill="#22d3ee" />
      <rect x="2" y="3" width="12" height="2" fill="#8b5cf6" />
      <rect x="1" y="5" width="7" height="6" fill="#7c3aed" />
      <rect x="8" y="5" width="7" height="6" fill="#5b21b6" />
      <rect x="2" y="11" width="12" height="2" fill="#4c1d95" />
      <rect x="4" y="13" width="8" height="2" fill="#3b0764" />
      <rect x="5" y="4" width="6" height="2" fill="#c4b5fd" />
      <rect x="3" y="6" width="2" height="4" fill="#a78bfa" />
    </svg>
  );
}

function PixelCheckIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="9" y="2" width="2" height="2" fill="currentColor" />
      <rect x="7" y="4" width="2" height="2" fill="currentColor" />
      <rect x="5" y="6" width="2" height="2" fill="currentColor" />
      <rect x="3" y="8" width="2" height="2" fill="currentColor" />
      <rect x="1" y="6" width="2" height="2" fill="currentColor" />
    </svg>
  );
}

function PixelArrowIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 12"
      fill="none"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="5" width="9" height="2" fill="currentColor" />
      <rect x="8" y="3" width="2" height="2" fill="currentColor" />
      <rect x="6" y="1" width="2" height="2" fill="currentColor" />
      <rect x="8" y="7" width="2" height="2" fill="currentColor" />
      <rect x="6" y="9" width="2" height="2" fill="currentColor" />
      <rect x="10" y="5" width="2" height="2" fill="currentColor" />
    </svg>
  );
}

function PixelPipelineDiagram({ activeIndex }: { activeIndex: number }) {
  const nodes = [
    { x: 16, label: 'WhatsApp y Web', color: '#34d399' },
    { x: 168, label: 'Chatbot IA', color: '#a78bfa' },
    { x: 320, label: 'Reglas y pago', color: '#fbbf24' },
    { x: 472, label: 'POS / Comanda', color: '#22d3ee' },
  ];

  return (
    <div className="w-full overflow-x-auto pb-1">
      <svg
        viewBox="0 0 608 112"
        className="w-full min-w-[520px] h-auto block"
        shapeRendering="crispEdges"
        role="img"
        aria-label="Diagrama de flujo desde WhatsApp y Web hacia el chatbot, validación de cobro y registro en tu sistema"
      >
        {/* Connecting pixel conduits */}
        {[0, 1, 2].map((pipeIdx) => {
          const isLit = pipeIdx < activeIndex;
          const startX = nodes[pipeIdx].x + 120;
          return (
            <g key={pipeIdx}>
              <rect
                x={startX}
                y={46}
                width={32}
                height={4}
                fill={isLit ? '#22d3ee' : '#2c3163'}
              />
              <rect
                x={startX + 10}
                y={42}
                width={6}
                height={12}
                fill={isLit ? '#a78bfa' : '#1b1f47'}
              />
              <rect
                x={startX + 24}
                y={44}
                width={4}
                height={8}
                fill={isLit ? '#22d3ee' : '#2c3163'}
              />
            </g>
          );
        })}

        {/* Stage pixel nodes */}
        {nodes.map((node, idx) => {
          const isActive = idx === activeIndex;
          const isPassed = idx < activeIndex;
          return (
            <g key={node.label}>
              {/* Hard pixel shadow */}
              <rect
                x={node.x + 4}
                y={18}
                width={120}
                height={64}
                fill={isActive ? '#0b3c4d' : '#09091c'}
              />
              {/* Node box */}
              <rect
                x={node.x}
                y={14}
                width={120}
                height={64}
                fill={isActive ? '#171c42' : '#0e1026'}
                stroke={isActive ? '#22d3ee' : isPassed ? '#5c4bc4' : '#2c3163'}
                strokeWidth="2"
              />
              {/* Top pixel accent bar */}
              <rect
                x={node.x + 2}
                y={16}
                width={116}
                height={6}
                fill={isActive || isPassed ? node.color : '#222652'}
              />
              {/* Pixel node icon block */}
              <rect
                x={node.x + 12}
                y={34}
                width={12}
                height={12}
                fill={isActive ? node.color : '#2c3163'}
              />
              <rect
                x={node.x + 30}
                y={36}
                width={74}
                height={4}
                fill={isActive ? '#f3f6ff' : '#4a528a'}
              />
              <rect
                x={node.x + 30}
                y={44}
                width={52}
                height={4}
                fill={isActive ? '#a9b4db' : '#2f3566'}
              />
              <text
                x={node.x + 60}
                y={102}
                textAnchor="middle"
                fill={isActive ? '#f3f6ff' : '#a9b4db'}
                fontSize="13"
                fontFamily="var(--font-space), sans-serif"
                fontWeight={isActive ? '700' : '500'}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ServicesLandingClient() {
  const [scrolled, setScrolled] = useState(false);

  // Simulator state
  const [scenarioId, setScenarioId] = useState<string>(businessScenarios[0].id);
  const [completedSteps, setCompletedSteps] = useState<number>(0);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Integrations pipeline state
  const [activeLayerId, setActiveLayerId] = useState<string>(integrationLayers[0].id);

  // Selected package state
  const [selectedPackageId, setSelectedPackageId] = useState<string>('completo');

  // Quote form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    servicePackage: servicePackages[2].formValue,
    businessType: businessTypeOptions[0],
    currentSystem: '',
    message: '',
  });
  const [formStatus, setFormStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [completedSteps, scenarioId]);

  const currentScenario =
    businessScenarios.find((s) => s.id === scenarioId) ?? businessScenarios[0];

  // Build visible chat messages & live system record from completed steps
  const simulatorMessages: SimulatorMessage[] = [...currentScenario.initialMessages];
  let liveRecord: SimulatorSystemRecord = { ...currentScenario.initialRecord };

  for (let i = 0; i < completedSteps; i++) {
    const step = currentScenario.steps[i];
    if (!step) break;
    simulatorMessages.push(
      {
        id: `${currentScenario.id}-c-${i}`,
        sender: 'customer',
        text: step.customerMessage,
        time: step.timeCustomer,
      },
      {
        id: `${currentScenario.id}-b-${i}`,
        sender: 'bot',
        text: step.botReply,
        time: step.timeBot,
      }
    );
    liveRecord = { ...liveRecord, ...step.recordUpdate };
  }

  const nextStep = currentScenario.steps[completedSteps] ?? null;

  const activeLayerIndex = Math.max(
    0,
    integrationLayers.findIndex((layer) => layer.id === activeLayerId)
  );
  const activeLayer = integrationLayers[activeLayerIndex] ?? integrationLayers[0];

  const selectedPackage =
    servicePackages.find((pkg) => pkg.id === selectedPackageId) ?? servicePackages[2];

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setCompletedSteps(0);
  };

  const handleQuoteSelectedPackage = () => {
    setFormData((prev) => ({
      ...prev,
      servicePackage: selectedPackage.formValue,
    }));
    const target = document.getElementById('cotizar');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formStatus.type === 'error') {
      setFormStatus({ type: 'idle', message: '' });
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setFormStatus({
        type: 'error',
        message: 'Completa tu nombre, correo electrónico y los detalles de tu negocio.',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setFormStatus({
        type: 'error',
        message: 'Ingresa un correo electrónico válido para poder responderte.',
      });
      return;
    }

    setFormStatus({ type: 'loading', message: 'Enviando solicitud...' });

    const compiledSubject = `[Servicios] ${formData.servicePackage} (${formData.businessType})`;
    const compiledMessage = [
      `Servicio de interés: ${formData.servicePackage}`,
      `Giro del negocio: ${formData.businessType}`,
      `Sistema actual: ${formData.currentSystem.trim() || 'No especificado'}`,
      '',
      'Detalles del proyecto:',
      formData.message.trim(),
    ].join('\n');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: compiledSubject,
          message: compiledMessage,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setFormStatus({
          type: 'success',
          message:
            'Solicitud enviada. Revisaré tu flujo de pedidos y te responderé en menos de 24 horas hábiles.',
        });
        setFormData((prev) => ({
          ...prev,
          name: '',
          email: '',
          currentSystem: '',
          message: '',
        }));
      } else {
        setFormStatus({
          type: 'error',
          message:
            data.error || 'No se pudo enviar en este momento. Intenta nuevamente en unos minutos.',
        });
      }
    } catch {
      setFormStatus({
        type: 'error',
        message: 'Error de conexión. Revisa tu internet e intenta nuevamente.',
      });
    }
  };

  const statusToneColor =
    liveRecord.statusTone === 'confirmed'
      ? 'text-[var(--svc-emerald)]'
      : liveRecord.statusTone === 'preparing'
        ? 'text-[var(--svc-amber)]'
        : 'text-[var(--svc-muted)]';

  return (
    <div className="min-h-dvh flex flex-col">
      {/* ── Single-line Header (borderless at y = 0, pixel border once scrolled) ── */}
      <header className={`svc-header ${scrolled ? 'svc-header-scrolled' : ''}`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-2.5 text-white shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--svc-cyan)] focus-visible:outline-offset-4"
          >
            <PixelCubeIcon className="w-6 h-6 shrink-0" />
            <span className="svc-wordmark">Enrique.dev</span>
          </Link>

          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
            <a href="#demo" className="svc-nav-link">
              Demo en vivo
            </a>
            <a href="#soluciones" className="svc-nav-link">
              Soluciones
            </a>
            <a href="#integraciones" className="svc-nav-link">
              Integraciones
            </a>
            <a href="#paquetes" className="svc-nav-link">
              Paquetes
            </a>
            <Link href="/" className="svc-nav-link">
              Portafolio 3D
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link href="/" className="svc-nav-link md:hidden">
              Portafolio
            </Link>
            <a href="#cotizar" className="svc-btn-nav">
              Cotizar
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ── Hero: Centered monumental headline + wide 16-bit dark kitchen stage ── */}
        <section className="svc-hero-backdrop pt-20 pb-16 sm:pt-24 sm:pb-24 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl flex flex-col items-center text-center">
            <h1 className="svc-hero-title max-w-5xl text-white">
              Páginas web y chatbots que venden y registran tus pedidos
            </h1>

            <p className="svc-body mt-4 max-w-[54ch] text-[var(--svc-muted)]">
              Creamos sitios web y asistentes para WhatsApp conectados directo a tu cocina, caja o
              sistema interno sin comisiones por venta.
            </p>

            <div className="mt-6">
              <a href="#cotizar" className="svc-btn-primary">
                <span>Cotizar mi sistema</span>
                <PixelArrowIcon className="w-4 h-4" />
              </a>
            </div>

            {/* Wide pixel-art hero stage visible above the fold */}
            <figure className="mt-8 sm:mt-10 w-full">
              <div className="svc-pixel-frame relative w-full aspect-[16/9] overflow-hidden bg-[#070714]">
                <Image
                  src="/services/hero-dark-kitchen.jpg"
                  alt="Ilustración en pixel art de una dark kitchen recibiendo pedidos por WhatsApp conectados a su pantalla de cocina, impresora de comandas y repartidor"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 1152px"
                  className="object-cover svc-pixel-art-img"
                />
              </div>
              <figcaption className="svc-sm mt-3 text-left text-[var(--svc-muted)]">
                Flujo automatizado para dark kitchens y negocios locales: el cliente escribe por
                WhatsApp o web, la orden entra a cocina y sale a reparto sin captura manual.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ── Interactive Live Simulator: Dark Kitchen & SMBs ── */}
        <section
          id="demo"
          className="svc-pixel-divider py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl">
              <h2 className="svc-h2">
                Prueba cómo entra un pedido de WhatsApp directo a tu sistema
              </h2>
              <p className="svc-body mt-4 max-w-[65ch] text-[var(--svc-muted)]">
                Selecciona un giro de negocio y haz clic en los mensajes del cliente. Verás cómo el
                asistente confirma detalles y registra la orden en el sistema interno al instante.
              </p>
            </div>

            {/* Connected segmented tabs for business scenarios */}
            <div className="mt-8">
              <div
                role="tablist"
                aria-label="Ejemplos por giro de negocio"
                className="svc-segmented"
              >
                {businessScenarios.map((scenario) => (
                  <button
                    key={scenario.id}
                    type="button"
                    role="tab"
                    aria-selected={scenario.id === currentScenario.id}
                    onClick={() => handleSelectScenario(scenario.id)}
                    className="svc-segmented-item"
                  >
                    {scenario.tabLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Unified 2-pane pixel workbench (zero nested cages) */}
            <div className="svc-pixel-frame mt-6 grid grid-cols-1 md:grid-cols-[1.08fr_0.92fr]">
              {/* Left pane: Simulated WhatsApp / Web Chat */}
              <div className="flex flex-col bg-[var(--svc-surface-chat)] border-b-2 md:border-b-0 md:border-r-2 border-[var(--svc-border)]">
                <div className="flex items-center justify-between gap-4 px-5 py-4 border-b-2 border-[var(--svc-border)] bg-[#0f132b]">
                  <div>
                    <h3 className="svc-body svc-font-pixel font-bold text-white">
                      {currentScenario.businessName}
                    </h3>
                    <p className="svc-sm text-[var(--svc-muted)]">
                      {currentScenario.channelLabel} · {currentScenario.city}
                    </p>
                  </div>
                  {completedSteps > 0 && (
                    <button
                      type="button"
                      onClick={() => setCompletedSteps(0)}
                      className="svc-sm font-semibold text-[var(--svc-cyan)] hover:text-white cursor-pointer underline underline-offset-4"
                    >
                      Reiniciar demo
                    </button>
                  )}
                </div>

                <div
                  ref={chatScrollRef}
                  className="svc-chat-scroll flex-1 space-y-4 px-5 py-5 min-h-[280px] max-h-[420px] overflow-y-auto"
                  aria-live="polite"
                >
                  {simulatorMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`svc-message-enter flex flex-col ${
                        msg.sender === 'customer' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[88%] px-4 py-3 border-2 ${
                          msg.sender === 'customer'
                            ? 'bg-[#251b54] border-[#6d4aff] text-white'
                            : 'bg-[#121735] border-[var(--svc-border)] text-[var(--svc-text)]'
                        }`}
                      >
                        <p className="svc-sm text-inherit">{msg.text}</p>
                        <p className="svc-sm svc-tabular mt-1.5 text-[var(--svc-muted)] text-right">
                          {msg.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-5 py-4 border-t-2 border-[var(--svc-border)] bg-[#0d1024]">
                  {nextStep ? (
                    <div className="space-y-2.5">
                      <p className="svc-sm text-[var(--svc-muted)]">
                        Siguiente paso del cliente ({completedSteps + 1} de{' '}
                        {currentScenario.steps.length}):
                      </p>
                      <button
                        type="button"
                        onClick={() => setCompletedSteps((prev) => prev + 1)}
                        className="svc-chat-reply flex items-center justify-between gap-3"
                      >
                        <span>{nextStep.promptLabel}</span>
                        <PixelArrowIcon className="w-4 h-4 shrink-0 text-[var(--svc-cyan)]" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="svc-sm font-semibold text-[var(--svc-emerald)]">
                        Pedido completado y enviado al sistema interno.
                      </p>
                      <button
                        type="button"
                        onClick={() => setCompletedSteps(0)}
                        className="svc-sm font-semibold text-[var(--svc-cyan)] hover:text-white cursor-pointer underline underline-offset-4"
                      >
                        Volver a simular
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right pane: Live Internal System Record (POS / Kitchen Display / Sheet) */}
              <div className="flex flex-col justify-between bg-[var(--svc-surface)]">
                <div>
                  <div className="flex items-center justify-between gap-4 px-5 py-4 border-b-2 border-[var(--svc-border)] bg-[#111530]">
                    <div>
                      <h3 className="svc-body svc-font-pixel font-bold text-[var(--svc-cyan)]">
                        {liveRecord.systemName}
                      </h3>
                      <p className="svc-sm text-[var(--svc-muted)]">{liveRecord.syncTarget}</p>
                    </div>
                    <span className={`svc-sm font-bold svc-tabular ${statusToneColor}`}>
                      {liveRecord.statusLabel}
                    </span>
                  </div>

                  <div className="px-5 py-5 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b-2 border-[var(--svc-border)]">
                      <div>
                        <p className="svc-sm text-[var(--svc-muted)]">Registro</p>
                        <p className="svc-body font-bold text-white svc-tabular">
                          {liveRecord.recordId}
                        </p>
                      </div>
                      <div>
                        <p className="svc-sm text-[var(--svc-muted)]">Cliente</p>
                        <p className="svc-body font-semibold text-white">
                          {liveRecord.customerLabel}
                        </p>
                      </div>
                      <div>
                        <p className="svc-sm text-[var(--svc-muted)]">Entrega o sede</p>
                        <p className="svc-sm text-white">{liveRecord.destination}</p>
                      </div>
                      <div>
                        <p className="svc-sm text-[var(--svc-muted)]">Pago</p>
                        <p className="svc-sm text-white">{liveRecord.payment}</p>
                      </div>
                    </div>

                    <div>
                      <p className="svc-sm text-[var(--svc-muted)] mb-3">
                        Detalle capturado automáticamente
                      </p>
                      {liveRecord.items.length === 0 ? (
                        <p className="svc-sm text-[var(--svc-muted)] py-3">
                          Aún no hay conceptos. Envía el primer mensaje en el chat de la izquierda
                          para ver cómo se llena la comanda.
                        </p>
                      ) : (
                        <ul className="divide-y-2 divide-[var(--svc-border)] border-y-2 border-[var(--svc-border)]">
                          {liveRecord.items.map((item) => (
                            <li
                              key={item.name}
                              className="flex items-center justify-between gap-4 py-2.5 svc-sm"
                            >
                              <span className="text-white">{item.name}</span>
                              <span className="svc-tabular font-semibold text-[var(--svc-accent-bright)] shrink-0">
                                ${item.price} MXN
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-4 flex items-baseline justify-between gap-4">
                        <span className="svc-body font-semibold text-[var(--svc-muted)]">
                          Total registrado
                        </span>
                        <span className="svc-body svc-font-pixel font-bold text-[var(--svc-cyan)] svc-tabular">
                          {liveRecord.totalLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4 border-t-2 border-[var(--svc-border)] bg-[#0c0e22]">
                  <p className="svc-sm text-[var(--svc-muted)]">{liveRecord.notes}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Solutions: Asymmetric Editorial Showcase with Custom Pixel Art ── */}
        <section
          id="soluciones"
          className="svc-pixel-divider py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl space-y-20">
            <div className="max-w-3xl">
              <h2 className="svc-h2">
                Contrata una sola pieza o arma tu canal de ventas completo
              </h2>
              <p className="svc-body mt-4 max-w-[65ch] text-[var(--svc-muted)]">
                Cada negocio tiene prioridades distintas. Podemos lanzar solo tu página web, solo tu
                chatbot de WhatsApp o conectar ambos directamente a tu sistema interno.
              </p>
            </div>

            {/* Split 1: Web + Digital Menu */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="md:col-span-6 space-y-4">
                <h3 className="svc-body svc-font-pixel font-bold text-[var(--svc-cyan)]">
                  Páginas web comerciales y menús digitales propios
                </h3>
                <p className="svc-body max-w-[60ch] text-[var(--svc-text)]">
                  Tu cliente abre tu enlace desde Instagram, Google Maps o WhatsApp, revisa tu menú
                  o catálogo en segundos desde el celular y hace su pedido sin intermediarios.
                </p>
                <ul className="space-y-3 pt-2 text-[var(--svc-muted)]">
                  <li className="flex items-start gap-3 svc-body">
                    <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-cyan)]" />
                    <span>
                      Ideal para dark kitchens que quieren recuperar el margen perdido en apps de
                      reparto.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 svc-body">
                    <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-cyan)]" />
                    <span>
                      Catálogos rápidos para restaurantes, boutiques, clínicas y negocios de
                      servicios locales.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 svc-body">
                    <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-cyan)]" />
                    <span>
                      Diseño ligero optimizado para datos móviles, SEO local y dominio propio.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-6">
                <div className="svc-pixel-frame relative aspect-[3/2] w-full overflow-hidden bg-[#070714]">
                  <Image
                    src="/services/pixel-web-store.jpg"
                    alt="Ilustración pixel art de un menú digital y tienda web mostrando platillos, carrito de compra y cajas listas para entrega"
                    fill
                    sizes="(max-width: 768px) 100vw, 560px"
                    className="object-cover svc-pixel-art-img"
                  />
                </div>
              </div>
            </div>

            {/* Split 2: Chatbots + System Integration */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="md:col-span-6 order-2 md:order-1">
                <div className="svc-pixel-frame-cyan relative aspect-[3/2] w-full overflow-hidden bg-[#070714]">
                  <Image
                    src="/services/pixel-pos-sync.jpg"
                    alt="Ilustración pixel art de burbujas de WhatsApp conectadas por cables de datos a un punto de venta, impresora de tickets y servidores"
                    fill
                    sizes="(max-width: 768px) 100vw, 560px"
                    className="object-cover svc-pixel-art-img"
                  />
                </div>
              </div>

              <div className="md:col-span-6 order-1 md:order-2 space-y-4">
                <h3 className="svc-body svc-font-pixel font-bold text-[var(--svc-accent-bright)]">
                  Chatbots en WhatsApp y Web integrados a tu operación
                </h3>
                <p className="svc-body max-w-[60ch] text-[var(--svc-text)]">
                  Cuando llegan diez mensajes juntos un viernes por la noche, un chatbot entrenado
                  con tu operación responde al instante, confirma cada extra y registra la orden en
                  tu sistema.
                </p>
                <ul className="space-y-3 pt-2 text-[var(--svc-muted)]">
                  <li className="flex items-start gap-3 svc-body">
                    <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-emerald)]" />
                    <span>
                      Captura productos, cantidades, dirección, notas de cocina y método de pago sin
                      errores de transcripción.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 svc-body">
                    <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-emerald)]" />
                    <span>
                      Si tu POS, CRM o ERP cuenta con API o webhooks, conectamos el registro de
                      pedidos directamente.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 svc-body">
                    <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-emerald)]" />
                    <span>
                      Si todavía manejas todo en libretas o Excel, montamos tu tablero en Google
                      Sheets o un panel de comandas a medida.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Clean 3-column typographic benefit band (no card boxes) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 svc-pixel-divider">
              <div className="space-y-2 border-t-4 border-[var(--svc-cyan)] pt-4">
                <h3 className="svc-body svc-font-pixel font-bold text-white">
                  Más margen por cada pedido
                </h3>
                <p className="svc-body text-[var(--svc-muted)]">
                  Tus clientes frecuentes piden directo en tu web o WhatsApp sin ceder porcentajes
                  en cada orden a plataformas externas.
                </p>
              </div>
              <div className="space-y-2 border-t-4 border-[var(--svc-accent)] pt-4">
                <h3 className="svc-body svc-font-pixel font-bold text-white">
                  Atención veloz en horas pico
                </h3>
                <p className="svc-body text-[var(--svc-muted)]">
                  Responde menús, tiempos de entrega y disponibilidad en segundos incluso cuando tu
                  equipo está saturado en cocina o mostrador.
                </p>
              </div>
              <div className="space-y-2 border-t-4 border-[var(--svc-emerald)] pt-4">
                <h3 className="svc-body svc-font-pixel font-bold text-white">
                  Orden y control desde el día uno
                </h3>
                <p className="svc-body text-[var(--svc-muted)]">
                  Cada venta queda registrada con folio, productos y total para facilitar tu corte
                  diario y seguimiento con clientes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Integrations Architecture Pipeline ── */}
        <section
          id="integraciones"
          className="svc-pixel-divider py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl">
              <h2 className="svc-h2">Se adapta a las herramientas que ya usas hoy</h2>
              <p className="svc-body mt-4 max-w-[65ch] text-[var(--svc-muted)]">
                Explora cada etapa del flujo para ver cómo conectamos WhatsApp y tu sitio web con tu
                operación diaria sin obligarte a cambiar todo tu software.
              </p>
            </div>

            <div className="mt-8">
              <div
                role="tablist"
                aria-label="Capas de integración del sistema"
                className="svc-segmented"
              >
                {integrationLayers.map((layer) => (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={layer.id === activeLayer.id}
                    onClick={() => setActiveLayerId(layer.id)}
                    className="svc-segmented-item"
                  >
                    {layer.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="svc-pixel-frame mt-6 p-5 sm:p-8 space-y-8">
              <PixelPipelineDiagram activeIndex={activeLayerIndex} />

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6 svc-pixel-divider">
                <div className="md:col-span-6 space-y-3">
                  <h3 className="svc-body svc-font-pixel font-bold text-white">
                    {activeLayer.title}
                  </h3>
                  <p className="svc-body text-[var(--svc-muted)]">{activeLayer.description}</p>
                  <p className="svc-body font-semibold text-[var(--svc-cyan)] pt-2">
                    Resultado: {activeLayer.outcome}
                  </p>
                </div>

                <div className="md:col-span-6">
                  <p className="svc-sm font-semibold text-white mb-3">
                    Qué conectamos en esta etapa
                  </p>
                  <ul className="space-y-3 text-[var(--svc-muted)]">
                    {activeLayer.connections.map((item) => (
                      <li key={item} className="flex items-start gap-3 svc-body">
                        <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-accent-bright)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Packages Selector (Radio group + single primary CTA) ── */}
        <section
          id="paquetes"
          className="svc-pixel-divider py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl">
              <h2 className="svc-h2">Empieza con una web, un chatbot o todo conectado</h2>
              <p className="svc-body mt-4 max-w-[65ch] text-[var(--svc-muted)]">
                Selecciona el alcance que mejor encaja con tu etapa actual. Cada proyecto se cotiza
                con alcance claro según tu catálogo y las integraciones que requieras.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Paquetes de servicio"
              className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6"
            >
              {servicePackages.map((pkg) => {
                const isSelected = pkg.id === selectedPackage.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className="svc-package-option flex flex-col justify-between p-6"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="svc-body svc-font-pixel font-bold text-white">
                            {pkg.name}
                          </h3>
                          <p className="svc-sm text-[var(--svc-cyan)] mt-1">{pkg.benefitTitle}</p>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`mt-1 h-4 w-4 shrink-0 border-2 ${
                            isSelected
                              ? 'border-[var(--svc-cyan)] bg-[var(--svc-cyan)]'
                              : 'border-[var(--svc-border)] bg-transparent'
                          }`}
                        />
                      </div>

                      <p className="svc-body text-[var(--svc-muted)]">{pkg.summary}</p>

                      <ul className="space-y-2.5 pt-3 border-t-2 border-[var(--svc-border)]">
                        {pkg.includes.map((line) => (
                          <li
                            key={line}
                            className="flex items-start gap-2.5 svc-body text-[var(--svc-text)]"
                          >
                            <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-accent-bright)]" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-4 border-t-2 border-[var(--svc-border)] space-y-1">
                      <p className="svc-sm text-white font-semibold">{pkg.timeline}</p>
                      <p className="svc-sm text-[var(--svc-muted)]">{pkg.audience}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="svc-body text-[var(--svc-muted)]">
                Opción seleccionada:{' '}
                <span className="font-bold text-white">{selectedPackage.name}</span>
              </p>
              <button
                type="button"
                onClick={handleQuoteSelectedPackage}
                className="svc-btn-primary"
              >
                <span>Cotizar: {selectedPackage.name}</span>
                <PixelArrowIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* ── Quote & Demo Contact Section ── */}
        <section
          id="cotizar"
          className="svc-pixel-divider py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="md:col-span-5 space-y-6">
              <h2 className="svc-h2">Cuéntame cómo opera tu negocio y armamos una demo</h2>
              <p className="svc-body text-[var(--svc-muted)]">
                Comparte qué vendes, cómo recibes pedidos hoy y si usas algún POS, Google Sheets o
                sistema interno. Te responderé con una propuesta concreta y una ruta realista.
              </p>

              <div className="space-y-4 pt-4 svc-pixel-divider">
                <div>
                  <h3 className="svc-body svc-font-pixel font-bold text-white">
                    Cómo trabajamos juntos
                  </h3>
                  <ul className="mt-3 space-y-3 text-[var(--svc-muted)]">
                    <li className="flex items-start gap-3 svc-body">
                      <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-cyan)]" />
                      <span>
                        Revisamos tu menú, catálogo o flujo de citas en una llamada breve de 15
                        minutos.
                      </span>
                    </li>
                    <li className="flex items-start gap-3 svc-body">
                      <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-cyan)]" />
                      <span>
                        Validamos si tu sistema actual permite integración directa o conviene un
                        panel de pedidos ligero.
                      </span>
                    </li>
                    <li className="flex items-start gap-3 svc-body">
                      <PixelCheckIcon className="w-4 h-4 mt-1.5 shrink-0 text-[var(--svc-cyan)]" />
                      <span>
                        Pruebas el chatbot con pedidos reales antes de abrirlo a tus clientes.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 svc-pixel-divider space-y-2 svc-sm text-[var(--svc-muted)]">
                  <p>
                    <span className="font-semibold text-white">Ubicación:</span> Monterrey, N.L. y
                    proyectos remotos en México y LATAM
                  </p>
                  <p>
                    <span className="font-semibold text-white">Tiempo de respuesta:</span> Menos de
                    24 horas hábiles
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 svc-pixel-frame p-6 sm:p-8">
              {formStatus.message && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mb-6 p-4 border-2 svc-sm font-medium ${
                    formStatus.type === 'success'
                      ? 'bg-[#082c21] border-[var(--svc-emerald)] text-[#d1fae5]'
                      : formStatus.type === 'error'
                        ? 'bg-[#360d18] border-[#f87171] text-[#fee2e2]'
                        : 'bg-[#101c3d] border-[var(--svc-cyan)] text-[#e0f2fe]'
                  }`}
                >
                  {formStatus.message}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="svc-name" className="block svc-sm font-semibold text-white">
                      Tu nombre
                    </label>
                    <input
                      id="svc-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleFormChange}
                      disabled={formStatus.type === 'loading'}
                      placeholder="Ej. Andrea López"
                      className="svc-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="svc-email" className="block svc-sm font-semibold text-white">
                      Correo electrónico
                    </label>
                    <input
                      id="svc-email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleFormChange}
                      disabled={formStatus.type === 'loading'}
                      placeholder="tu@negocio.com"
                      className="svc-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="svc-package" className="block svc-sm font-semibold text-white">
                      Qué necesitas
                    </label>
                    <select
                      id="svc-package"
                      name="servicePackage"
                      value={formData.servicePackage}
                      onChange={handleFormChange}
                      disabled={formStatus.type === 'loading'}
                      className="svc-input"
                    >
                      {servicePackages.map((pkg) => (
                        <option key={pkg.id} value={pkg.formValue}>
                          {pkg.formValue}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="svc-business" className="block svc-sm font-semibold text-white">
                      Giro de tu negocio
                    </label>
                    <select
                      id="svc-business"
                      name="businessType"
                      value={formData.businessType}
                      onChange={handleFormChange}
                      disabled={formStatus.type === 'loading'}
                      className="svc-input"
                    >
                      {businessTypeOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="svc-system" className="block svc-sm font-semibold text-white">
                    Sistema que usas hoy (opcional)
                  </label>
                  <input
                    id="svc-system"
                    name="currentSystem"
                    type="text"
                    value={formData.currentSystem}
                    onChange={handleFormChange}
                    disabled={formStatus.type === 'loading'}
                    placeholder="Ej. SoftRestaurant, Loyverse, Google Sheets, Notion o ninguno"
                    className="svc-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="svc-message" className="block svc-sm font-semibold text-white">
                    Cuéntame sobre tu operación o pedidos
                  </label>
                  <textarea
                    id="svc-message"
                    name="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={handleFormChange}
                    disabled={formStatus.type === 'loading'}
                    placeholder="Ej. Tengo una dark kitchen de hamburguesas, recibimos unos 40 pedidos al día por WhatsApp y queremos automatizar la toma de pedidos y pasarlos a cocina."
                    className="svc-input resize-y min-h-[120px]"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={formStatus.type === 'loading'}
                    className="svc-btn-primary w-full sm:w-auto"
                  >
                    <span>
                      {formStatus.type === 'loading'
                        ? 'Enviando solicitud...'
                        : 'Solicitar propuesta y demo'}
                    </span>
                    <PixelArrowIcon className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* ── Pixel Footer ── */}
      <footer className="svc-pixel-divider bg-[#050510] py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <Link href="/services" className="inline-flex items-center gap-2.5 text-white">
              <PixelCubeIcon className="w-5 h-5" />
              <span className="svc-wordmark">Enrique.dev</span>
            </Link>
            <p className="svc-sm text-[var(--svc-muted)]">
              Desarrollo web, chatbots de WhatsApp e integraciones para negocios en crecimiento.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link href="/" className="svc-nav-link">
              Volver al portafolio 3D
            </Link>
            <Link href="/notes" className="svc-nav-link">
              Notas técnicas
            </Link>
            <a href="#demo" className="svc-nav-link">
              Simulador
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
