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
      const previous = Number(localStorage.getItem('soho-hero') ?? '-1');
      const next = (previous + 1) % 5;
      localStorage.setItem('soho-hero', String(next));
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
      <section className="soho-entrance relative isolate overflow-hidden bg-[#101817] text-white">
        <style>{` .soho-aurora { opacity:1; background:linear-gradient(115deg,transparent 15%,rgba(0,170,180,.28) 35%,rgba(0,220,210,.16) 43%,transparent 65%); background-size:250% 250%; } @keyframes sohoWave { 0%,100% { background-position:0% 40%; } 50% { background-position:100% 65%; } } @media (prefers-reduced-motion:no-preference) { .soho-aurora { animation:sohoWave 8s ease-in-out infinite; } } .soho-aurora span { position:absolute; width:95%; height:65%; border-radius:50%; filter:blur(22px); background:radial-gradient(ellipse,rgba(0,205,210,.65),rgba(0,150,160,.17) 45%,transparent 73%); } .soho-aurora span:nth-child(1) { top:-25%; left:-30%; } .soho-aurora span:nth-child(2) { bottom:-28%; right:-30%; background:radial-gradient(ellipse,rgba(36,198,200,.55),rgba(0,145,150,.13) 45%,transparent 75%); } .soho-aurora span:nth-child(3) { top:30%; left:25%; background:radial-gradient(ellipse,rgba(0,165,175,.32),transparent 75%); } @keyframes sohoAuroraDrift { 0%,100% { transform:translate3d(-5%,0,0) rotate(-12deg) scale(1); } 50% { transform:translate3d(55%,35%,0) rotate(22deg) scale(1.3); } } @media (prefers-reduced-motion:no-preference) { .soho-aurora span { animation:sohoAuroraDrift 9s ease-in-out infinite; } .soho-aurora span:nth-child(2) { animation-duration:13s; animation-delay:-12s; } .soho-aurora span:nth-child(3) { animation-duration:17s; animation-delay:-19s; } } @keyframes sohoReveal { from { opacity:0; transform:translateY(22px); } to { opacity:1; transform:translateY(0); } } @keyframes sohoPhoto { from { opacity:0; transform:scale(1.075); } to { opacity:1; transform:scale(1); } } @keyframes sohoSweep { from { transform:scaleX(0); } to { transform:scaleX(1); } } @media (prefers-reduced-motion:no-preference) { .soho-entrance .hero-photo { animation:sohoPhoto 1.15s cubic-bezier(.2,.7,.2,1) both; } .soho-entrance .hero-copy > * { animation:sohoReveal .7s cubic-bezier(.2,.7,.2,1) both; } .soho-entrance .hero-copy > :nth-child(2) { animation-delay:.1s; } .soho-entrance .hero-copy > :nth-child(3) { animation-delay:.2s; } .soho-entrance .hero-copy > :nth-child(4) { animation-delay:.3s; } .soho-entrance .hero-line { transform-origin:left; animation:sohoSweep .9s .15s both; } .soho-entrance details[open] > p { animation:sohoReveal .25s ease-out both; } } .soho-entrance summary { transition:color .2s; } .soho-entrance summary:hover { color:#67e8e4; } .soho-entrance a:active { transform:scale(.97); }`}</style>
        <div aria-hidden="true" className="soho-aurora pointer-events-none absolute inset-0 overflow-hidden"><span/><span/><span/></div>
        <div key={hero} className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-8 lg:px-12 lg:py-10">
          {(() => {
            const photos=['1568901346375-23c9450c58cd','1550547660-d9450f859349','1561758033-d89a9ad46330','1550317138-10000687a72b','1565299624946-b28f40a0ae38'];
            const photo=(i:number,cls:string,overlay=false)=> <div className={(overlay?'absolute inset-0 h-full w-full':'relative')+' isolate overflow-hidden bg-neutral-900 '+cls}><Image src={'https://images.unsplash.com/photo-'+photos[i]+'?q=85&w=3840&auto=format&fit=crop'} alt="Fotografía gastronómica ilustrativa" fill priority sizes="(max-width: 768px) 100vw, 65vw" className="hero-photo object-cover" onError={e=>{const img=e.currentTarget;if(!img.dataset.fallback){img.dataset.fallback='1';img.removeAttribute('srcset');img.src='https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1600&auto=format&fit=crop';}}} /></div>;
            const actions=<div className="flex flex-wrap gap-3"><Link href="/menu" className="soho-shimmer flex min-h-12 min-w-[135px] flex-1 items-center justify-center rounded-xl bg-white px-5 py-3 text-center text-sm font-black text-neutral-950 transition hover:-translate-y-1">Pedir para recoger</Link><a href={siteConfig.cayluUrl} target="_blank" rel="noreferrer" className="flex min-h-14 flex-1 items-center justify-center rounded-xl bg-[#049ca5] px-5 py-3 text-center text-sm font-black text-white transition hover:-translate-y-1">Domicilio con Caylu</a></div>;
            const info=<div className="w-full"><div className="relative mt-7 divide-y divide-white/15 border-y border-white/15 text-left">
                <span aria-hidden="true" className="hero-line pointer-events-none absolute -top-px left-0 h-px w-16 bg-[#24c6c8]" /><details className="py-3"><summary className="cursor-pointer text-sm font-semibold">Horarios y disponibilidad</summary><p className="mt-3 text-sm leading-6 text-white/80">{businessHoursLabelFromSettings(settings)} Puedes hacer el pedido antes de que abra la cocina; la recogida se programa automáticamente para la primera hora disponible.</p></details>
                <details className="py-3"><summary className="cursor-pointer text-sm font-semibold">Recogida · {fastestLabel}</summary><p className="mt-3 text-sm leading-6 text-white/80">Consulta la carta, prepara tu pedido y sigue el estado en tiempo real. Completa el pago y el pedido entra directamente en SOHO. La primera recogida estimada es sobre las {fastestLabel}. También puedes seleccionar otra hora disponible de cocina.</p></details>
                <details className="py-3"><summary className="cursor-pointer text-sm font-semibold">Reparto a domicilio</summary><p className="mt-3 text-sm leading-6 text-white/80">Para domicilio, accede directamente al perfil de SOHO en Caylu, el canal de delivery que usa el establecimiento.</p></details>
                <details className="py-3"><summary className="cursor-pointer text-sm font-semibold">Ubicación y pago</summary><p className="mt-3 text-sm leading-6 text-white/80">Recogida en Calle A Mariña, 3, Cambados. Pago online seguro con tarjeta.</p></details>
              </div></div>;
            const heading=(t:string)=> <h1 className="text-[clamp(2rem,4.2vw,4.5rem)] font-black leading-[1.02] tracking-tight">{t}</h1>;
            if(hero===0)return <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.2fr]"><div className="hero-copy space-y-6">{heading('Hoy toca SOHO.')}{actions}{info}</div>{photo(0,'aspect-[4/3] rounded-[2rem] lg:aspect-[5/6] lg:max-h-[690px]')}</div>;
            if(hero===1)return <div className="hero-copy"><div className="relative overflow-hidden rounded-[2rem]">{photo(1,'h-[300px] sm:h-[440px] lg:h-[520px]')}<div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"/><div className="absolute bottom-0 left-0 max-w-3xl p-6 sm:p-10">{heading('Hamburguesas y mucho más.')}</div></div><div className="mt-6 grid items-start gap-5 lg:grid-cols-2">{actions}{info}</div></div>;
            if(hero===2)return <div className="hero-copy grid gap-4 lg:grid-cols-[1fr_1fr_1fr]"><div className="rounded-[2rem] bg-[#075e61] p-7 sm:p-10 lg:col-span-2">{heading('Tu próximo antojo.')}<div className="mt-8 max-w-xl">{actions}</div></div>{photo(2,'min-h-[240px] rounded-[2rem] lg:row-span-2')}{photo(0,'min-h-[200px] rounded-[2rem]') }<div className="rounded-[2rem] border border-white/15 bg-black/25 p-5">{info}</div></div>;
            if(hero===3)return <div className="hero-copy grid gap-6 lg:grid-cols-[1.25fr_1fr]"><div className="relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[2rem] lg:min-h-[480px]">{photo(3,'',true) }<div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent"/><div className="relative p-7 sm:p-10">{heading('Disfruta a tu manera.')}</div></div><div className="flex flex-col justify-center gap-4"><Link href="/menu" className="rounded-[1.5rem] bg-white p-5 sm:p-7 text-neutral-950 transition hover:-translate-y-1"><span className="text-xs font-bold uppercase tracking-widest">En el local</span><strong className="mt-2 block text-3xl">Pedir para recoger →</strong><span className="mt-2 block text-sm">Primera recogida estimada: {fastestLabel}</span></Link><a href={siteConfig.cayluUrl} target="_blank" rel="noreferrer" className="rounded-[1.5rem] bg-[#049ca5] p-5 sm:p-7 transition hover:-translate-y-1"><span className="text-xs font-bold uppercase tracking-widest">En casa</span><strong className="mt-2 block text-3xl">Domicilio con Caylu →</strong></a>{info}</div></div>;
            return <div className="hero-copy grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
              <div className="flex flex-col gap-5 lg:pr-8">{heading('¿Qué te apetece hoy?')}{actions}{info}</div>
              <div className="grid grid-cols-2 grid-rows-2 gap-3 sm:gap-4">
                {photo(4,'row-span-2 min-h-[280px] rounded-[1.5rem] sm:min-h-[340px] lg:min-h-[420px]')}
                {photo(1,'min-h-[135px] rounded-[1.5rem]')}
                {photo(2,'min-h-[135px] rounded-[1.5rem]')}
              </div>
            </div>;
          })()}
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
