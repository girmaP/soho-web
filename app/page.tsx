'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock3, ListOrdered, MapPin, Navigation, Phone, Send, UserRound } from 'lucide-react';
import { siteConfig } from '@/lib/siteConfig';
import { businessHoursLabelFromSettings, defaultBusinessSettings, getBusinessSettings, nextKitchenPickupAt } from '@/lib/businessConfig';

const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=A%20Mari%C3%B1a%203%2C%20Cambados';

function pickupTimeLabel(date: Date | null) {
  if (!date) return 'próximo servicio';
  return new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(date);
}

export default function HomePage() {
  const [contact, setContact] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactStatus, setContactStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [hero, setHero] = useState(0);
  useEffect(() => {
    try {
      const previous = Number(sessionStorage.getItem('soho-hero') ?? '-1');
      const next = (previous + 1) % 4;
      sessionStorage.setItem('soho-hero', String(next));
      setHero(next);
    } catch { setHero(0); }
  }, []);
  const [settings, setSettings] = useState(defaultBusinessSettings);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes('type=recovery') && hash.includes('access_token=')) {
      window.location.replace(`/admin/reset-password${hash}`);
      return;
    }

    getBusinessSettings().then(setSettings).catch(() => setSettings(defaultBusinessSettings));
  }, []);

  const fastestPickup = useMemo(() => nextKitchenPickupAt(settings, new Date()), [settings]);
  const fastestLabel = pickupTimeLabel(fastestPickup);

  async function submitContact(e: React.FormEvent) {
    e.preventDefault();
    setContactStatus('');
    if (!contact.name.trim() || !contact.email.trim() || !contact.phone.trim() || !contact.message.trim()) {
      setContactStatus('Completa nombre, correo, teléfono y mensaje.');
      return;
    }
    setSending(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim(), message: contact.message.trim() })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo enviar el mensaje.');
      setContact({ name: '', email: '', phone: '', message: '' });
      setContactStatus('Mensaje enviado. Te responderemos lo antes posible.');
    } catch (error: any) {
      setContactStatus(error.message || 'No se pudo enviar el mensaje. Inténtalo de nuevo.');
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="bg-[#f8f4ee]">
      <section className="relative isolate min-h-[calc(100vh-68px)] overflow-hidden bg-neutral-950 text-white">
        <Image key={hero} src={['1568901346375-23c9450c58cd','1550547660-d9450f859349','1561758033-d89a9ad46330','1550317138-10000687a72b'].map(id => 'https://images.unsplash.com/photo-'+id+'?q=85&w=3840&auto=format&fit=crop')[hero]} alt="Fotografía gastronómica ilustrativa" fill priority sizes="100vw" className={'soho-hero-zoom object-cover transition-opacity duration-700 '+(hero===2?'opacity-45':'opacity-65')} onError={(e)=>{e.currentTarget.style.opacity='0';}} />
        <div className={'absolute inset-0 -z-0 '+['bg-gradient-to-t from-black via-black/50 to-black/20','bg-gradient-to-r from-black/90 via-black/55 to-transparent','bg-gradient-to-br from-[#036b71]/90 via-black/55 to-black/30','bg-gradient-to-l from-black/90 via-black/55 to-transparent'][hero]} />
        <div className={'relative mx-auto flex min-h-[calc(100vh-68px)] max-w-7xl flex-col px-5 py-16 md:px-12 '+['justify-end items-center text-center','justify-center items-start','justify-center items-center text-center','justify-center items-end'][hero]}>
          <div className={'w-full max-w-3xl '+(hero===2?'rounded-[2rem] border border-white/20 bg-black/35 p-6 backdrop-blur-md md:p-12':'')}>
            <h1 className="text-5xl font-black leading-[0.95] tracking-tight drop-shadow-xl md:text-7xl">{['Hoy toca SOHO.','Hamburguesas y mucho más.','Tu próximo antojo.','Disfruta SOHO a tu manera.'][hero]}</h1>
            <div className={'mt-8 flex flex-wrap gap-3 '+(hero===0||hero===2?'justify-center':'')}>
              <Link href="/menu" className="soho-shimmer rounded-2xl bg-white px-7 py-4 font-black text-neutral-950 shadow-xl transition hover:-translate-y-1 hover:scale-[1.03]">Pedir para recoger</Link>
              <a href={siteConfig.cayluUrl} target="_blank" rel="noreferrer" className="rounded-2xl bg-[#049ca5] px-7 py-4 font-black text-white shadow-xl transition hover:-translate-y-1 hover:scale-[1.03]">Pedir a domicilio con Caylu</a>
            </div>
            <div className="mt-6 grid gap-2 text-left sm:grid-cols-2">
              <details className="group rounded-xl border border-white/25 bg-black/60 p-4 backdrop-blur"><summary className="cursor-pointer font-bold">Horarios y disponibilidad</summary><p className="mt-3 text-sm leading-6">{businessHoursLabelFromSettings(settings)} Puedes hacer el pedido antes de que abra la cocina; la recogida se programa automáticamente para la primera hora disponible.</p></details>
              <details className="group rounded-xl border border-white/25 bg-black/60 p-4 backdrop-blur"><summary className="cursor-pointer font-bold">Recogida · {fastestLabel}</summary><p className="mt-3 text-sm leading-6">Consulta la carta, prepara tu pedido y sigue el estado en tiempo real. Completa el pago y el pedido entra directamente en SOHO. La primera recogida estimada es sobre las {fastestLabel}. También puedes seleccionar otra hora disponible de cocina.</p></details>
              <details className="rounded-xl border border-white/25 bg-black/60 p-4 backdrop-blur"><summary className="cursor-pointer font-bold">Reparto a domicilio</summary><p className="mt-3 text-sm leading-6">Para domicilio, accede directamente al perfil de SOHO en Caylu, el canal de delivery que usa el establecimiento.</p></details>
              <details className="rounded-xl border border-white/25 bg-black/60 p-4 backdrop-blur"><summary className="cursor-pointer font-bold">Ubicación y pago</summary><p className="mt-3 text-sm leading-6">Recogida en Calle A Mariña, 3, Cambados. Pago online seguro con tarjeta.</p></details>
            </div>
          </div>
          <div className="mt-8 flex gap-3" aria-label="Cambiar diseño de portada">{[0,1,2,3].map(i=><button key={i} type="button" aria-label={'Diseño '+(i+1)} aria-pressed={hero===i} onClick={()=>setHero(i)} className={'h-3 rounded-full transition-all hover:bg-white '+(hero===i?'w-10 bg-[#049ca5]':'w-3 bg-white/50')} />)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="soho-interactive-card soho-lift rounded-[1.5rem] border border-black/10 bg-white p-7 shadow-sm"><div className="flex gap-5"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-cyan-50 text-orange-500"><ListOrdered size={28} /></span><div><h2 className="text-xl font-black text-neutral-950">1. Elige</h2><p className="mt-2 text-sm font-medium leading-6 text-neutral-600">Consulta la carta desde el móvil y añade productos al carrito.</p></div></div></div>
          <div className="soho-interactive-card soho-lift rounded-[1.5rem] border border-black/10 bg-white p-7 shadow-sm"><div className="flex gap-5"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-cyan-50 text-orange-500"><UserRound size={28} /></span><div><h2 className="text-xl font-black text-neutral-950">2. Envía</h2><p className="mt-2 text-sm font-medium leading-6 text-neutral-600">Deja nombre, teléfono y notas para recogida en local.</p></div></div></div>
          <div className="soho-interactive-card soho-lift rounded-[1.5rem] border border-black/10 bg-white p-7 shadow-sm"><div className="flex gap-5"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-cyan-50 text-orange-500"><Clock3 size={28} /></span><div><h2 className="text-xl font-black text-neutral-950">3. Recoge desde las {fastestLabel}</h2><p className="mt-2 text-sm font-medium leading-6 text-neutral-600">«Lo antes posible» se adapta al horario de cocina y al tiempo de preparación. También puedes elegir otra hora disponible.</p></div></div></div>
        </div>
      </section>

      <section id="contacto" className="mx-auto max-w-7xl px-4 pb-16">
        <div className="grid overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-sm transition duration-500 hover:shadow-xl lg:grid-cols-2">
          <div className="p-6 md:p-10">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#049ca5]">Contacto</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-neutral-950">¿Tienes alguna duda?</h2>
            <p className="mt-3 max-w-xl text-base font-medium leading-7 text-neutral-600">Escríbenos para cualquier consulta sobre pedidos, horarios o recogida en local. También puedes venir directamente a Calle A Mariña, 3, Cambados.</p>

            <form onSubmit={submitContact} className="mt-8 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className="rounded-2xl border border-black/10 bg-neutral-50 px-4 py-4 text-sm font-semibold outline-none transition focus:border-[#049ca5] focus:bg-white" placeholder="Nombre" />
                <input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className="rounded-2xl border border-black/10 bg-neutral-50 px-4 py-4 text-sm font-semibold outline-none transition focus:border-[#049ca5] focus:bg-white" placeholder="Teléfono" />
              </div>
              <input value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} type="email" className="rounded-2xl border border-black/10 bg-neutral-50 px-4 py-4 text-sm font-semibold outline-none transition focus:border-[#049ca5] focus:bg-white" placeholder="Correo electrónico" />
              <textarea value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} className="min-h-36 rounded-2xl border border-black/10 bg-neutral-50 px-4 py-4 text-sm font-semibold outline-none transition focus:border-[#049ca5] focus:bg-white" placeholder="Mensaje" />
              {contactStatus && <p className="rounded-2xl bg-cyan-50 px-4 py-3 text-sm font-bold text-[#036b71]">{contactStatus}</p>}
              <button type="submit" disabled={sending} className="inline-flex w-fit items-center gap-2 rounded-2xl bg-neutral-950 px-6 py-4 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#037f86] disabled:opacity-60"><Send size={18} /> {sending ? 'Enviando...' : 'Enviar mensaje'}</button>
            </form>
          </div>

          <div className="border-t border-black/10 bg-neutral-100 p-4 lg:border-l lg:border-t-0">
            <div className="h-full overflow-hidden rounded-[1.5rem] bg-white shadow-sm">
              <iframe title="Mapa SOHO Cambados" className="h-80 w-full border-0 lg:h-[420px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=A%20Mari%C3%B1a%203%2C%20Cambados&output=embed" />
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div><h3 className="flex items-center gap-2 text-lg font-black text-neutral-950"><MapPin size={20} /> Calle A Mariña, 3, Cambados</h3><p className="mt-1 flex items-center gap-2 text-sm font-semibold text-neutral-600"><Phone size={16} /> +34 644 53 57 78</p></div>
                <a href={mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#049ca5] px-5 py-3 text-sm font-black text-white transition hover:bg-[#037f86]"><Navigation size={17} /> Cómo llegar</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
