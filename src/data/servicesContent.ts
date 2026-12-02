export interface SimulatorMessage {
  id: string;
  sender: 'customer' | 'bot';
  text: string;
  time: string;
}

export interface SimulatorOrderItem {
  name: string;
  qty: number;
  price: number;
}

export interface SimulatorSystemRecord {
  systemName: string;
  recordId: string;
  statusLabel: string;
  statusTone: 'pending' | 'preparing' | 'confirmed';
  customerLabel: string;
  channel: string;
  destination: string;
  payment: string;
  syncTarget: string;
  items: SimulatorOrderItem[];
  totalLabel: string;
  notes: string;
}

export interface SimulatorStep {
  promptLabel: string;
  customerMessage: string;
  botReply: string;
  timeCustomer: string;
  timeBot: string;
  recordUpdate: Partial<SimulatorSystemRecord>;
}

export interface BusinessScenario {
  id: string;
  tabLabel: string;
  businessName: string;
  businessType: string;
  city: string;
  channelLabel: string;
  summary: string;
  initialMessages: SimulatorMessage[];
  initialRecord: SimulatorSystemRecord;
  steps: SimulatorStep[];
}

export interface IntegrationLayer {
  id: string;
  label: string;
  title: string;
  description: string;
  connections: string[];
  outcome: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  benefitTitle: string;
  audience: string;
  timeline: string;
  summary: string;
  includes: string[];
  formValue: string;
}

export const businessScenarios: BusinessScenario[] = [
  {
    id: 'dark-kitchen',
    tabLabel: 'Dark kitchen',
    businessName: 'Kuro Smash Burgers',
    businessType: 'Dark kitchen con entregas locales',
    city: 'Monterrey, N.L.',
    channelLabel: 'WhatsApp Business',
    summary:
      'Recibe pedidos en hora pico sin contestar uno por uno y manda la comanda directo a cocina y caja.',
    initialMessages: [
      {
        id: 'dk-0',
        sender: 'bot',
        text: 'Hola, bienvenido a Kuro Smash. Puedes ver el menú o decirme qué se te antoja hoy y te lo preparamos en minutos.',
        time: '20:14',
      },
    ],
    initialRecord: {
      systemName: 'Comanda de cocina y POS',
      recordId: 'Esperando pedido',
      statusLabel: 'En espera',
      statusTone: 'pending',
      customerLabel: 'Cliente WhatsApp',
      channel: 'WhatsApp API',
      destination: 'Sin dirección capturada',
      payment: 'Por definir',
      syncTarget: 'POS cocina + Google Sheets',
      items: [],
      totalLabel: '$0 MXN',
      notes: 'El pedido se registra automáticamente cuando el cliente confirma.',
    },
    steps: [
      {
        promptLabel: 'Pedir 2 combos Doble Smash',
        customerMessage: 'Hola, quiero 2 combos Doble Smash con papas trufadas y 2 refrescos.',
        botReply:
          'Perfecto: 2 Combos Doble Smash ($390 MXN) con papas trufadas (+$60 MXN). Total parcial: $450 MXN. ¿Envío a domicilio o pasas a recoger?',
        timeCustomer: '20:15',
        timeBot: '20:15',
        recordUpdate: {
          recordId: 'Borrador #104',
          statusLabel: 'Capturando orden',
          statusTone: 'preparing',
          customerLabel: 'Carlos M. (+52 81 **** 4821)',
          items: [
            { name: 'Combo Doble Smash x2', qty: 2, price: 390 },
            { name: 'Upgrade papas trufadas x2', qty: 2, price: 60 },
          ],
          totalLabel: '$450 MXN',
          notes: 'Validando modalidad de entrega y extras.',
        },
      },
      {
        promptLabel: 'Enviar a Cumbres y pagar con tarjeta',
        customerMessage: 'Envío a Paseo de los Leones 2410, Cumbres. Pago con link de tarjeta.',
        botReply:
          'Zona Cumbres confirmada ($35 MXN de envío). Total: $485 MXN. Te comparto tu link de pago seguro; al acreditarse enviamos la orden directo a plancha.',
        timeCustomer: '20:16',
        timeBot: '20:16',
        recordUpdate: {
          recordId: 'Orden #104',
          statusLabel: 'Pago pendiente',
          statusTone: 'preparing',
          destination: 'Paseo de los Leones 2410, Cumbres',
          payment: 'Link de tarjeta ($485 MXN)',
          items: [
            { name: 'Combo Doble Smash x2', qty: 2, price: 390 },
            { name: 'Upgrade papas trufadas x2', qty: 2, price: 60 },
            { name: 'Envío zona Cumbres', qty: 1, price: 35 },
          ],
          totalLabel: '$485 MXN',
          notes: 'Link de pago generado vía webhook.',
        },
      },
      {
        promptLabel: 'Confirmar pago y enviar a cocina',
        customerMessage: 'Listo, ya quedó pagado.',
        botReply:
          'Pago recibido. Tu orden #104 ya salió impresa en nuestra cocina. Tiempo estimado de entrega: 28 minutos. Te aviso cuando salga el repartidor.',
        timeCustomer: '20:17',
        timeBot: '20:17',
        recordUpdate: {
          recordId: 'Comanda #104',
          statusLabel: 'Registrada en cocina',
          statusTone: 'confirmed',
          payment: 'Pagado con tarjeta (Folio #8821)',
          syncTarget: 'Impresora térmica + POS + Sheets',
          notes: 'Ticket enviado a pantalla de cocina y fila guardada en corte diario.',
        },
      },
    ],
  },
  {
    id: 'cocina-economica',
    tabLabel: 'Cocina y envíos',
    businessName: 'Sazón del Norte',
    businessType: 'Comidas corridas y pedidos de oficina',
    city: 'San Nicolás, N.L.',
    channelLabel: 'WhatsApp + Menú Web',
    summary:
      'Automatiza el menú diario, agrupa pedidos por oficina y organiza la ruta de entrega antes de las 12:00.',
    initialMessages: [
      {
        id: 'ce-0',
        sender: 'bot',
        text: 'Buen día. Hoy en Sazón del Norte tenemos milanesa, chilaquiles verdes con pollo y ensalada de atún. ¿Cuántos platillos apartamos?',
        time: '10:40',
      },
    ],
    initialRecord: {
      systemName: 'Hoja de producción y rutas',
      recordId: 'Esperando apartado',
      statusLabel: 'En espera',
      statusTone: 'pending',
      customerLabel: 'Cliente corporativo',
      channel: 'WhatsApp + Web',
      destination: 'Sin oficina asignada',
      payment: 'Por definir',
      syncTarget: 'Google Sheets + Panel de entregas',
      items: [],
      totalLabel: '$0 MXN',
      notes: 'Cada pedido actualiza el conteo diario de platillos y ruta.',
    },
    steps: [
      {
        promptLabel: 'Apartar 4 comidas para oficina',
        customerMessage: 'Quiero 3 milanesas con arroz y 1 ensalada de atún para la oficina.',
        botReply:
          'Anotados: 3 menús de milanesa ($390 MXN) y 1 ensalada de atún ($125 MXN). Total: $515 MXN. ¿A qué hora y oficina los mandamos?',
        timeCustomer: '10:41',
        timeBot: '10:41',
        recordUpdate: {
          recordId: 'Ruta #22',
          statusLabel: 'Apartado en proceso',
          statusTone: 'preparing',
          customerLabel: 'Laura G. (Despacho Contable)',
          items: [
            { name: 'Menú milanesa con arroz x3', qty: 3, price: 390 },
            { name: 'Ensalada de atún x1', qty: 1, price: 125 },
          ],
          totalLabel: '$515 MXN',
          notes: 'Descontando 4 porciones del cupo diario.',
        },
      },
      {
        promptLabel: 'Programar entrega 1:30 PM',
        customerMessage: 'En Torre Anáhuac piso 4 a la 1:30 PM, pagamos por transferencia.',
        botReply:
          'Listo. Quedó programada tu entrega en Torre Anáhuac piso 4 para la 1:30 PM. Te envío los datos bancarios y en cuanto confirmes entra en la ruta.',
        timeCustomer: '10:42',
        timeBot: '10:42',
        recordUpdate: {
          recordId: 'Ruta #22',
          statusLabel: 'Programada 13:30',
          statusTone: 'preparing',
          destination: 'Torre Anáhuac, Piso 4',
          payment: 'Transferencia SPEI ($515 MXN)',
          notes: 'Asignada al repartidor turno 13:00.',
        },
      },
      {
        promptLabel: 'Confirmar pedido en hoja diaria',
        customerMessage: 'Te mandé el comprobante, gracias.',
        botReply:
          'Comprobante validado. Tu pedido #22 quedó registrado en cocina y en la ruta de las 13:30. Te mandamos aviso 10 minutos antes de llegar.',
        timeCustomer: '10:44',
        timeBot: '10:44',
        recordUpdate: {
          recordId: 'Pedido #22',
          statusLabel: 'Confirmado en ruta',
          statusTone: 'confirmed',
          payment: 'Transferencia confirmada',
          syncTarget: 'Google Sheets + Alertas cocina',
          notes: 'Fila agregada en producción y corte de caja del día.',
        },
      },
    ],
  },
  {
    id: 'clinica',
    tabLabel: 'Clínica o servicios',
    businessName: 'Dental San Pedro',
    businessType: 'Consultorio y agenda de citas',
    city: 'San Pedro, N.L.',
    channelLabel: 'Web + WhatsApp',
    summary:
      'Responde dudas de tratamientos, consulta espacios reales y agenda pacientes directo en tu calendario.',
    initialMessages: [
      {
        id: 'cl-0',
        sender: 'bot',
        text: 'Hola, soy el asistente de Dental San Pedro. Puedo cotizar servicios o agendar tu cita según disponibilidad real.',
        time: '15:10',
      },
    ],
    initialRecord: {
      systemName: 'Agenda y CRM de pacientes',
      recordId: 'Sin cita activa',
      statusLabel: 'Disponible',
      statusTone: 'pending',
      customerLabel: 'Paciente nuevo',
      channel: 'Widget Web + WhatsApp',
      destination: 'Consultorio 2',
      payment: 'En consultorio',
      syncTarget: 'Google Calendar + CRM',
      items: [],
      totalLabel: '$0 MXN',
      notes: 'El bot consulta espacios libres para evitar empalmes.',
    },
    steps: [
      {
        promptLabel: 'Consultar limpieza dental en la tarde',
        customerMessage: '¿Cuánto cuesta la limpieza y tienen espacio mañana en la tarde?',
        botReply:
          'La limpieza ultrasónica con revisión cuesta $850 MXN. Mañana tenemos horario disponible a las 16:30 y a las 18:00. ¿Cuál prefieres?',
        timeCustomer: '15:11',
        timeBot: '15:11',
        recordUpdate: {
          recordId: 'Pre-reserva #41',
          statusLabel: 'Verificando agenda',
          statusTone: 'preparing',
          customerLabel: 'Diego R.',
          items: [{ name: 'Limpieza ultrasónica + diagnóstico', qty: 1, price: 850 }],
          totalLabel: '$850 MXN',
          notes: 'Horarios libres consultados en Google Calendar.',
        },
      },
      {
        promptLabel: 'Apartar martes 18:00 hrs',
        customerMessage: 'A las 18:00 por favor, mi nombre es Diego Ramírez.',
        botReply:
          'Excelente, Diego. Bloqueé el espacio de mañana a las 18:00 en Consultorio 2. ¿Confirmamos para enviarte recordatorio por WhatsApp?',
        timeCustomer: '15:12',
        timeBot: '15:12',
        recordUpdate: {
          recordId: 'Cita #41',
          statusLabel: 'Horario bloqueado',
          statusTone: 'preparing',
          customerLabel: 'Diego Ramírez',
          destination: 'Mañana 18:00, Consultorio 2',
          notes: 'Pendiente confirmación final del paciente.',
        },
      },
      {
        promptLabel: 'Confirmar cita y recordatorio',
        customerMessage: 'Sí, confirmado.',
        botReply:
          'Cita confirmada para mañana a las 18:00. Quedó registrada en nuestra agenda y recibirás un recordatorio automático 2 horas antes.',
        timeCustomer: '15:12',
        timeBot: '15:12',
        recordUpdate: {
          recordId: 'Cita #41',
          statusLabel: 'Agendada en calendario',
          statusTone: 'confirmed',
          syncTarget: 'Google Calendar + Recordatorio WA',
          notes: 'Evento creado y recordatorio automático programado.',
        },
      },
    ],
  },
  {
    id: 'tienda-local',
    tabLabel: 'Tienda local',
    businessName: 'Florería Aura',
    businessType: 'Catálogo web y pedidos mismo día',
    city: 'Guadalajara y envíos',
    channelLabel: 'Tienda Web + WhatsApp',
    summary:
      'Recomienda productos del catálogo web, verifica inventario y registra cada orden en tu tienda o ERP.',
    initialMessages: [
      {
        id: 'tl-0',
        sender: 'bot',
        text: 'Hola, bienvenido a Florería Aura. Dime ocasión, presupuesto o colonia de entrega y te muestro arreglos disponibles hoy.',
        time: '11:20',
      },
    ],
    initialRecord: {
      systemName: 'Inventario y órdenes web',
      recordId: 'Sin orden nueva',
      statusLabel: 'En espera',
      statusTone: 'pending',
      customerLabel: 'Visitante web',
      channel: 'Web + WhatsApp',
      destination: 'Sin dirección',
      payment: 'Por definir',
      syncTarget: 'Panel web + Inventario',
      items: [],
      totalLabel: '$0 MXN',
      notes: 'El chatbot consulta stock real antes de ofrecer arreglos.',
    },
    steps: [
      {
        promptLabel: 'Buscar ramo de cumpleaños hoy',
        customerMessage: 'Busco un ramo de cumpleaños alrededor de $700 con entrega hoy.',
        botReply:
          'Tengo en stock para entrega hoy: Ramo Girasol y Rosas ($680 MXN) y Caja Pastel ($740 MXN). Ambos incluyen tarjeta personalizada.',
        timeCustomer: '11:21',
        timeBot: '11:21',
        recordUpdate: {
          recordId: 'Carrito #309',
          statusLabel: 'Stock verificado',
          statusTone: 'preparing',
          customerLabel: 'Sofía V.',
          items: [{ name: 'Ramo Girasol y Rosas (En stock)', qty: 1, price: 680 }],
          totalLabel: '$680 MXN',
          notes: 'Inventario consultado en tiempo real.',
        },
      },
      {
        promptLabel: 'Elegir Ramo Girasol con dedicatoria',
        customerMessage: 'El Ramo Girasol por favor. Tarjeta: Feliz cumple mamá. Envío a Col. Providencia.',
        botReply:
          'Anotada la tarjeta y entrega en Providencia ($70 MXN). Total: $750 MXN. Te paso el enlace de pago para apartar el arreglo.',
        timeCustomer: '11:22',
        timeBot: '11:22',
        recordUpdate: {
          recordId: 'Orden #309',
          statusLabel: 'Esperando pago',
          statusTone: 'preparing',
          destination: 'Col. Providencia (Entrega hoy)',
          payment: 'Checkout web ($750 MXN)',
          items: [
            { name: 'Ramo Girasol y Rosas', qty: 1, price: 680 },
            { name: 'Envío mismo día Providencia', qty: 1, price: 70 },
          ],
          totalLabel: '$750 MXN',
          notes: 'Tarjeta: Feliz cumple mamá.',
        },
      },
      {
        promptLabel: 'Acreditar pago y descontar stock',
        customerMessage: 'Ya completé el pago en el enlace.',
        botReply:
          'Orden #309 confirmada. Ya pasó al taller floral con tu dedicatoria y te avisaremos por WhatsApp en cuanto se entregue.',
        timeCustomer: '11:23',
        timeBot: '11:23',
        recordUpdate: {
          recordId: 'Orden #309',
          statusLabel: 'Registrada en inventario',
          statusTone: 'confirmed',
          payment: 'Pagado en línea',
          syncTarget: 'Tienda Web + Taller + Sheets',
          notes: 'Stock actualizado y orden enviada a preparación.',
        },
      },
    ],
  },
];

export const integrationLayers: IntegrationLayer[] = [
  {
    id: 'canales',
    label: 'Canales del cliente',
    title: 'Atiende donde tus clientes ya te escriben',
    description:
      'Tu negocio responde con la misma información tanto en WhatsApp Business como en el chat integrado de tu página web, sin obligar al cliente a descargar apps externas.',
    connections: [
      'WhatsApp Business Cloud API oficial',
      'Widget de chat embebido en tu sitio web',
      'Menú digital y catálogo con pedidos en un clic',
    ],
    outcome: 'Cero mensajes olvidados en hora pico y respuestas consistentes las 24 horas.',
  },
  {
    id: 'cerebro',
    label: 'Chatbot con IA',
    title: 'Entiende pedidos reales, extras y preguntas frecuentes',
    description:
      'No es un menú rígido de presione 1 o 2. El asistente entiende lenguaje natural, valida reglas de tu negocio y deriva a una persona cuando hace falta.',
    connections: [
      'Catálogo vivo con precios, modificadores y agotados',
      'Cálculo de envío por zona o código postal',
      'Traspaso inmediato a atención humana por WhatsApp',
    ],
    outcome: 'Pedidos completos y claros sin idas y vueltas innecesarias.',
  },
  {
    id: 'pagos',
    label: 'Validación y cobro',
    title: 'Confirma datos y agiliza el pago antes de producir',
    description:
      'El sistema verifica dirección, horario de entrega y método de pago para evitar pedidos falsos o confusiones en cocina y mostrador.',
    connections: [
      'Links de pago con Stripe o Mercado Pago',
      'Confirmación de transferencia o pago contra entrega',
      'Resúmenes automáticos antes de registrar la orden',
    ],
    outcome: 'Menos mermas en dark kitchens y cobros organizados desde el primer mensaje.',
  },
  {
    id: 'sistemas',
    label: 'Tus sistemas internos',
    title: 'Registra cada pedido directo en tu operación',
    description:
      'Conectamos el chatbot por API o webhooks a las herramientas que ya usas hoy, o construimos un panel ligero de comandas hecho a la medida de tu equipo.',
    connections: [
      'POS y pantallas de cocina (si tu sistema ofrece API o puente de impresión)',
      'Google Sheets, Notion, Airtable o CRM para seguimiento inmediato',
      'Panel propio de pedidos en Next.js y base de datos en la nube',
    ],
    outcome: 'Tu equipo solo prepara y entrega, sin capturar mensajes a mano.',
  },
];

export const servicePackages: ServicePackage[] = [
  {
    id: 'web',
    name: 'Página web comercial',
    benefitTitle: 'Vende directo sin depender de plataformas',
    audience: 'Ideal para negocios que necesitan presencia profesional, menú digital o catálogo rápido en celular.',
    timeline: 'Entrega estimada: 1 a 2 semanas',
    summary:
      'Sitio web rápido hecho a medida con diseño enfocado en conversión, catálogo o menú administrable y acceso inmediato a tu WhatsApp.',
    includes: [
      'Diseño responsivo optimizado para móvil y velocidad',
      'Menú digital, catálogo de servicios o landing de captación',
      'Botón directo a WhatsApp con mensajes prellenados',
      'SEO local básico, dominio propio y analítica de visitas',
    ],
    formValue: 'Página web comercial',
  },
  {
    id: 'chatbot',
    name: 'Chatbot WhatsApp y Web',
    benefitTitle: 'Atiende y toma pedidos las 24 horas',
    audience: 'Ideal para dark kitchens, restaurantes y PyMEs que pierden ventas por tardar en contestar WhatsApp.',
    timeline: 'Entrega estimada: 1 a 2 semanas',
    summary:
      'Asistente con IA entrenado con tu catálogo, reglas de negocio y horarios, capaz de capturar pedidos o citas y guardarlos automáticamente.',
    includes: [
      'Integración con WhatsApp Business API y/o chat web',
      'Captura guiada de productos, extras, dirección y pago',
      'Registro automático en Google Sheets, Notion o notificaciones',
      'Reglas para pasar la conversación a tu equipo humano',
    ],
    formValue: 'Chatbot WhatsApp y Web',
  },
  {
    id: 'completo',
    name: 'Sistema completo e integrado',
    benefitTitle: 'Web, chatbot y registro directo a tu sistema',
    audience: 'Ideal para dark kitchens y negocios en crecimiento que quieren automatizar todo el flujo de venta.',
    timeline: 'Entrega estimada: 2 a 4 semanas',
    summary:
      'Unimos tu sitio web de pedidos con tu chatbot de WhatsApp y lo conectamos directamente a tu POS, comanda de cocina, ERP o panel interno.',
    includes: [
      'Todo lo incluido en Página web comercial y Chatbot IA',
      'Integración por API/webhooks a tu POS, CRM o panel de comandas',
      'Notificaciones de estatus del pedido al cliente en WhatsApp',
      'Capacitación a tu equipo y soporte de arranque en vivo',
    ],
    formValue: 'Sistema completo (Web + Chatbot + Integración)',
  },
];

export const businessTypeOptions = [
  'Dark kitchen o restaurante',
  'Cocina económica o envíos locales',
  'Clínica, consultorio o citas',
  'Tienda local o catálogo',
  'Servicios profesionales / PyME',
  'Otro giro',
];
