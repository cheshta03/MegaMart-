import { useId, useState, type ReactNode } from 'react';
import type { ProductCategory } from '../types.ts';

interface ProductMediaProps {
  src: string;
  alt: string;
  category: ProductCategory;
  name: string;
  className?: string;
}

type ArtworkKey =
  | 'notepad'
  | 'ereader'
  | 'ssd'
  | 'dock'
  | 'webcam'
  | 'vlog'
  | 'sensor'
  | 'multimeter'
  | 'solder'
  | 'motor'
  | 'lithium'
  | 'solar'
  | 'bulb-plug'
  | 'desk-lamp'
  | 'magnetic-bar'
  | 'humidifier'
  | 'doorbell'
  | 'lock'
  | 'fallback';

function resolveArtwork(name: string): ArtworkKey {
  const lower = name.toLowerCase();
  if (lower.includes('notepad') || lower.includes('12.9 tablet')) return 'notepad';
  if (lower.includes('e-reader')) return 'ereader';
  if (lower.includes('ssd') || lower.includes('nvme')) return 'ssd';
  if (lower.includes('dock') || lower.includes('thunderbolt')) return 'dock';
  if (lower.includes('webcam')) return 'webcam';
  if (lower.includes('vlog')) return 'vlog';
  if (lower.includes('sensor')) return 'sensor';
  if (lower.includes('multimeter')) return 'multimeter';
  if (lower.includes('solder')) return 'solder';
  if (lower.includes('motor')) return 'motor';
  if (lower.includes('lithium') || lower.includes('tp4056')) return 'lithium';
  if (lower.includes('solar')) return 'solar';
  if (lower.includes('bulb') || lower.includes('plug')) return 'bulb-plug';
  if (lower.includes('desk lamp')) return 'desk-lamp';
  if (lower.includes('magnetic light')) return 'magnetic-bar';
  if (lower.includes('humidifier') || lower.includes('diffuser')) return 'humidifier';
  if (lower.includes('doorbell')) return 'doorbell';
  if (lower.includes('lock')) return 'lock';
  return 'fallback';
}

interface StudioScene {
  bgClass: string;
  label: string;
  render: (uid: string) => ReactNode;
}

function getScene(key: ArtworkKey, category: ProductCategory): StudioScene {
  switch (key) {
    case 'notepad':
      return {
        bgClass: 'bg-gradient-to-br from-[#ECEEEB] via-[#E4E7E4] to-[#D8DDD9] dark:from-[#1B1D21] dark:via-[#15171A] dark:to-[#101215]',
        label: '12.9" Studio Canvas · Stylus',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#D6D9DD" />
                <stop offset="100%" stopColor="#8E949E" />
              </linearGradient>
              <linearGradient id={`${uid}-screen`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F9F9F6" />
                <stop offset="100%" stopColor="#E6E7E1" />
              </linearGradient>
              <linearGradient id={`${uid}-pen`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#F4F4F2" />
                <stop offset="60%" stopColor="#B8BDC5" />
                <stop offset="100%" stopColor="#7C828C" />
              </linearGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="176" cy="222" rx="126" ry="18" fill={`url(#${uid}-shadow)`} />
            {/* Tablet aluminum shell */}
            <rect x="66" y="42" width="212" height="162" rx="14" fill={`url(#${uid}-body)`} />
            <rect x="70" y="46" width="204" height="154" rx="11" fill="#18191D" />
            {/* Matte reference canvas */}
            <rect x="79" y="55" width="186" height="136" rx="4" fill={`url(#${uid}-screen)`} />
            {/* Architectural grid */}
            <g stroke="#CBD0D4" strokeWidth="0.8">
              <line x1="103" y1="55" x2="103" y2="191" />
              <line x1="127" y1="55" x2="127" y2="191" />
              <line x1="151" y1="55" x2="151" y2="191" />
              <line x1="175" y1="55" x2="175" y2="191" />
              <line x1="199" y1="55" x2="199" y2="191" />
              <line x1="223" y1="55" x2="223" y2="191" />
              <line x1="247" y1="55" x2="247" y2="191" />
              <line x1="79" y1="79" x2="265" y2="79" />
              <line x1="79" y1="103" x2="265" y2="103" />
              <line x1="79" y1="127" x2="265" y2="127" />
              <line x1="79" y1="151" x2="265" y2="151" />
              <line x1="79" y1="175" x2="265" y2="175" />
            </g>
            {/* Architectural floorplan sketch */}
            <g stroke="#2B3038" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="108" y="82" width="88" height="66" fill="#2563EB" fillOpacity="0.06" />
              <line x1="152" y1="82" x2="152" y2="126" />
              <line x1="108" y1="118" x2="136" y2="118" />
              <path d="M136 118 A16 16 0 0 1 152 102" strokeDasharray="2 2" stroke="#2563EB" strokeWidth="1.2" />
              <line x1="152" y1="126" x2="196" y2="126" />
              <circle cx="222" cy="108" r="18" stroke="#2B3038" strokeDasharray="3 2" strokeWidth="1.1" />
              <line x1="204" y1="108" x2="240" y2="108" stroke="#2563EB" strokeWidth="1" />
              <line x1="222" y1="90" x2="222" y2="126" stroke="#2563EB" strokeWidth="1" />
            </g>
            {/* Tool palette strip */}
            <rect x="92" y="168" width="90" height="14" rx="7" fill="#18191D" fillOpacity="0.9" />
            <circle cx="105" cy="175" r="3" fill="#FFFFFF" />
            <circle cx="121" cy="175" r="3" fill="#3B82F6" />
            <circle cx="137" cy="175" r="3" fill="#D97706" />
            <rect x="150" y="173.5" width="22" height="3" rx="1.5" fill="#71717A" />
            {/* Front camera dot */}
            <circle cx="172" cy="50.5" r="1.4" fill="#3F424A" />
            {/* Magnetic stylus resting diagonally */}
            <g transform="rotate(-18 286 150)">
              <rect x="278" y="64" width="10" height="132" rx="5" fill={`url(#${uid}-pen)`} />
              <rect x="279" y="88" width="8" height="24" rx="2" fill="#27272A" opacity="0.16" />
              <polygon points="278,194 288,194 283,210" fill="#E4E4E7" />
              <polygon points="281.5,204 284.5,204 283,210" fill="#27272A" />
            </g>
          </svg>
        ),
      };

    case 'ereader':
      return {
        bgClass: 'bg-gradient-to-br from-[#F3EFE7] via-[#EAE3D5] to-[#DDD4C2] dark:from-[#211E1A] dark:via-[#191714] dark:to-[#13110F]',
        label: '300 PPI E-Ink · Warm Amber',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-bezel`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#35363C" />
                <stop offset="100%" stopColor="#16171A" />
              </linearGradient>
              <linearGradient id={`${uid}-paper`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF7E6" />
                <stop offset="100%" stopColor="#F0E3C7" />
              </linearGradient>
              <radialGradient id={`${uid}-glow`} cx="50%" cy="48%" r="48%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1C1917" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#1C1917" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="180" cy="130" r="118" fill={`url(#${uid}-glow)`} />
            <ellipse cx="180" cy="232" rx="88" ry="13" fill={`url(#${uid}-shadow)`} />
            {/* E-reader body with asymmetric ergonomic grip */}
            <rect x="108" y="28" width="144" height="196" rx="16" fill={`url(#${uid}-bezel)`} />
            <rect x="109" y="29" width="142" height="194" rx="15" stroke="#52525B" strokeWidth="1" opacity="0.5" />
            {/* Flush E-Ink screen */}
            <rect x="120" y="42" width="106" height="162" rx="3" fill={`url(#${uid}-paper)`} />
            {/* Physical page-turn buttons on right grip */}
            <rect x="234" y="88" width="6" height="28" rx="3" fill="#464850" />
            <rect x="234" y="128" width="6" height="28" rx="3" fill="#464850" />
            {/* Subtle serif-inspired book page */}
            <text x="132" y="66" fill="#44403C" fontFamily="Georgia, serif" fontSize="10" fontWeight="700" letterSpacing="1.2">
              CHAPTER IV
            </text>
            <line x1="132" y1="74" x2="156" y2="74" stroke="#B45309" strokeWidth="1.2" opacity="0.6" />
            <g stroke="#57534E" strokeWidth="2.1" strokeLinecap="round" opacity="0.72">
              <line x1="132" y1="90" x2="213" y2="90" />
              <line x1="132" y1="101" x2="208" y2="101" />
              <line x1="132" y1="112" x2="214" y2="112" />
              <line x1="132" y1="123" x2="196" y2="123" />
              <line x1="132" y1="140" x2="212" y2="140" />
              <line x1="132" y1="151" x2="205" y2="151" />
              <line x1="132" y1="162" x2="210" y2="162" />
              <line x1="132" y1="173" x2="180" y2="173" />
            </g>
            {/* Bottom progress line */}
            <line x1="132" y1="191" x2="214" y2="191" stroke="#D6C7A9" strokeWidth="2" strokeLinecap="round" />
            <line x1="132" y1="191" x2="178" y2="191" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ),
      };

    case 'ssd':
      return {
        bgClass: 'bg-gradient-to-br from-[#EAECEF] via-[#E1E4E9] to-[#D4D9E1] dark:from-[#1A1C22] dark:via-[#14161B] dark:to-[#0F1115]',
        label: 'PCIe Gen 4 · M.2 2280',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-pcb`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#262930" />
                <stop offset="100%" stopColor="#101216" />
              </linearGradient>
              <linearGradient id={`${uid}-chip`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3F444F" />
                <stop offset="100%" stopColor="#1F2228" />
              </linearGradient>
              <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5C96B" />
                <stop offset="100%" stopColor="#B88224" />
              </linearGradient>
              <linearGradient id={`${uid}-graphene`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#525866" stopOpacity="0.22" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#525866" stopOpacity="0.08" />
              </linearGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="180" cy="186" rx="138" ry="18" fill={`url(#${uid}-shadow)`} />
            <g transform="rotate(-11 180 132)">
              {/* M.2 PCB body with mounting notch and M-key notch */}
              <path
                d="M42 98 H292 V114 H304 V120 H292 V166 H42 C42 158 50 158 50 150 V114 C50 106 42 106 42 98 Z"
                fill={`url(#${uid}-pcb)`}
                stroke="#4B5563"
                strokeWidth="1"
              />
              {/* Semi-circular screw pad */}
              <path d="M42 122 A10 10 0 0 1 42 142" fill="#D1D5DB" opacity="0.85" />
              {/* Gold M.2 contact fingers */}
              <g fill={`url(#${uid}-gold)`}>
                {[102, 108, 126, 132, 138, 144, 150, 156, 161].map((y) => (
                  <rect key={y} x="290" y={y} width="16" height="3.2" rx="1" />
                ))}
              </g>
              {/* Copper trace lines */}
              <g stroke="#B88224" strokeWidth="0.9" opacity="0.45">
                <path d="M98 112 H118 L124 118 H134" />
                <path d="M98 152 H114 L122 146 H134" />
                <path d="M188 122 H204" />
                <path d="M188 142 H204" />
              </g>
              {/* Controller IC */}
              <rect x="66" y="114" width="32" height="36" rx="3" fill="#B6BDC8" stroke="#64748B" strokeWidth="1" />
              <text x="71" y="135" fill="#18181B" fontFamily="monospace" fontSize="6.5" fontWeight="700">
                G4
              </text>
              {/* DRAM chip */}
              <rect x="108" y="118" width="22" height="28" rx="2" fill={`url(#${uid}-chip)`} stroke="#525866" strokeWidth="0.8" />
              {/* Dual NAND Flash packages */}
              <rect x="140" y="109" width="60" height="46" rx="3" fill={`url(#${uid}-chip)`} stroke="#525866" strokeWidth="0.9" />
              <rect x="210" y="109" width="62" height="46" rx="3" fill={`url(#${uid}-chip)`} stroke="#525866" strokeWidth="0.9" />
              {/* Graphene label accent */}
              <rect x="146" y="115" width="48" height="34" rx="2" fill={`url(#${uid}-graphene)`} />
              <rect x="216" y="115" width="50" height="34" rx="2" fill={`url(#${uid}-graphene)`} />
              <text x="152" y="130" fill="#E4E4E7" fontFamily="monospace" fontSize="7" fontWeight="700" letterSpacing="0.8">
                STRATA
              </text>
              <text x="152" y="140" fill="#94A3B8" fontFamily="monospace" fontSize="6">
                7400 MB/s
              </text>
              <text x="225" y="136" fill="#F5C96B" fontFamily="monospace" fontSize="11" fontWeight="700">
                2TB
              </text>
              {/* Subtle SMD capacitors */}
              <g fill="#C9A26B">
                <rect x="66" y="156" width="5" height="2.5" />
                <rect x="74" y="156" width="5" height="2.5" />
                <rect x="86" y="156" width="5" height="2.5" />
                <rect x="108" y="106" width="6" height="2.5" />
                <rect x="118" y="106" width="6" height="2.5" />
              </g>
            </g>
          </svg>
        ),
      };

    case 'dock':
      return {
        bgClass: 'bg-gradient-to-br from-[#ECEEEF] via-[#E1E5E8] to-[#D4D9DE] dark:from-[#1B1D22] dark:via-[#14171B] dark:to-[#0E1014]',
        label: 'Thunderbolt 4 · 96W PD',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-top`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6E7480" />
                <stop offset="100%" stopColor="#3B404A" />
              </linearGradient>
              <linearGradient id={`${uid}-front`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2A2E36" />
                <stop offset="100%" stopColor="#14161B" />
              </linearGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="180" cy="192" rx="134" ry="19" fill={`url(#${uid}-shadow)`} />
            {/* Isometric top brushed deck */}
            <polygon points="82,92 278,92 308,128 52,128" fill={`url(#${uid}-top)`} />
            {/* Cooling fin ridges along top edge */}
            <g stroke="#24272E" strokeWidth="1.2" opacity="0.45">
              <line x1="94" y1="98" x2="266" y2="98" />
              <line x1="88" y1="104" x2="272" y2="104" />
              <line x1="82" y1="110" x2="278" y2="110" />
            </g>
            {/* Front machined face */}
            <rect x="52" y="128" width="256" height="54" rx="10" fill={`url(#${uid}-front)`} />
            <rect x="52.5" y="128.5" width="255" height="53" rx="9.5" stroke="#525866" strokeWidth="1" opacity="0.6" />
            {/* Front ports */}
            {/* SD 4.0 Slot */}
            <rect x="74" y="150" width="44" height="7" rx="3" fill="#0A0B0E" stroke="#525866" strokeWidth="1" />
            <text x="87" y="170" fill="#94A3B8" fontFamily="monospace" fontSize="6.5">SD 4.0</text>
            {/* Thunderbolt 4 USB-C x2 */}
            <rect x="136" y="149" width="24" height="9" rx="4.5" fill="#0A0B0E" stroke="#71717A" strokeWidth="1.2" />
            <rect x="142" y="152.5" width="12" height="2" rx="1" fill="#A1A1AA" />
            <text x="140" y="170" fill="#94A3B8" fontFamily="monospace" fontSize="6.5">TB4</text>
            <rect x="174" y="149" width="24" height="9" rx="4.5" fill="#0A0B0E" stroke="#71717A" strokeWidth="1.2" />
            <rect x="180" y="152.5" width="12" height="2" rx="1" fill="#A1A1AA" />
            <text x="178" y="170" fill="#94A3B8" fontFamily="monospace" fontSize="6.5">96W</text>
            {/* USB-A 10Gbps */}
            <rect x="212" y="148" width="24" height="11" rx="2" fill="#0A0B0E" stroke="#71717A" strokeWidth="1.1" />
            <rect x="215" y="150" width="18" height="3" fill="#3B82F6" opacity="0.85" />
            <text x="214" y="170" fill="#94A3B8" fontFamily="monospace" fontSize="6.5">10G</text>
            {/* 3.5mm Audio Jack */}
            <circle cx="256" cy="153.5" r="6" fill="#0A0B0E" stroke="#71717A" strokeWidth="1.2" />
            <circle cx="256" cy="153.5" r="3" fill="#27272A" />
            {/* Subtle cobalt power status LED */}
            <circle cx="282" cy="153.5" r="3" fill="#3B82F6" />
            <circle cx="282" cy="153.5" r="7" fill="#3B82F6" opacity="0.22" />
          </svg>
        ),
      };

    case 'webcam':
      return {
        bgClass: 'bg-gradient-to-br from-[#EDEFF2] via-[#E3E6EC] to-[#D6DBE3] dark:from-[#1B1D24] dark:via-[#14161B] dark:to-[#0E1015]',
        label: '4K Sensor · Privacy Shutter',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-barrel`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4B515C" />
                <stop offset="50%" stopColor="#262930" />
                <stop offset="100%" stopColor="#14161A" />
              </linearGradient>
              <radialGradient id={`${uid}-lens`} cx="40%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.65" />
                <stop offset="38%" stopColor="#1E3A8A" stopOpacity="0.9" />
                <stop offset="75%" stopColor="#090B12" />
                <stop offset="100%" stopColor="#020305" />
              </radialGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Subtle monitor top-edge silhouette */}
            <rect x="44" y="166" width="272" height="12" rx="4" fill="#2B2E36" opacity="0.25" />
            <ellipse cx="180" cy="212" rx="84" ry="12" fill={`url(#${uid}-shadow)`} />
            {/* Hinged clamp mount */}
            <path d="M148 136 H212 V176 L202 204 H158 L148 176 Z" fill="#202329" />
            <rect x="142" y="166" width="76" height="14" rx="4" fill="#32363F" />
            {/* Main CNC aluminum webcam barrel */}
            <rect x="96" y="72" width="168" height="72" rx="36" fill={`url(#${uid}-barrel)`} stroke="#646B78" strokeWidth="1.2" />
            {/* Left/Right acoustic mic perforations */}
            <g fill="#0A0B0D" opacity="0.85">
              <circle cx="118" cy="100" r="1.8" />
              <circle cx="126" cy="100" r="1.8" />
              <circle cx="118" cy="108" r="1.8" />
              <circle cx="126" cy="108" r="1.8" />
              <circle cx="118" cy="116" r="1.8" />
              <circle cx="126" cy="116" r="1.8" />
              <circle cx="234" cy="100" r="1.8" />
              <circle cx="242" cy="100" r="1.8" />
              <circle cx="234" cy="108" r="1.8" />
              <circle cx="242" cy="108" r="1.8" />
              <circle cx="234" cy="116" r="1.8" />
              <circle cx="242" cy="116" r="1.8" />
            </g>
            {/* Multi-element glass optical ring */}
            <circle cx="180" cy="108" r="30" fill="#0F1115" stroke="#525866" strokeWidth="2.5" />
            <circle cx="180" cy="108" r="23" fill="#181B22" stroke="#3B3F4A" strokeWidth="1.5" />
            <circle cx="180" cy="108" r="16" fill={`url(#${uid}-lens)`} />
            {/* Crisp specular lens reflections */}
            <ellipse cx="174" cy="101" rx="4.5" ry="2.2" transform="rotate(-30 174 101)" fill="#FFFFFF" opacity="0.7" />
            <circle cx="186" cy="115" r="1.8" fill="#93C5FD" opacity="0.65" />
            {/* Tiny indicator dot */}
            <circle cx="180" cy="83" r="2.2" fill="#22C55E" opacity="0.85" />
            {/* Sliding privacy shutter lip above lens */}
            <rect x="164" y="66" width="32" height="7" rx="3.5" fill="#71717A" />
          </svg>
        ),
      };

    case 'vlog':
      return {
        bgClass: 'bg-gradient-to-br from-[#F4F0E9] via-[#EAE5DB] to-[#DDD7CB] dark:from-[#211E1A] dark:via-[#181614] dark:to-[#11100E]',
        label: 'Framing Monitor · CRI 96+ LED',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <radialGradient id={`${uid}-light`} cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.62" />
                <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`${uid}-panel`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="100%" stopColor="#FCD34D" />
              </linearGradient>
              <linearGradient id={`${uid}-view`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>
            {/* Warm diffuser halo */}
            <circle cx="244" cy="122" r="88" fill={`url(#${uid}-light)`} />
            {/* Connecting cold-shoe bar */}
            <rect x="150" y="196" width="60" height="8" rx="4" fill="#27272A" />
            <rect x="174" y="204" width="12" height="22" rx="3" fill="#3F3F46" />
            {/* 5-inch Framing Monitor */}
            <rect x="52" y="70" width="150" height="104" rx="10" fill="#18191D" stroke="#525866" strokeWidth="1.5" />
            <rect x="61" y="79" width="132" height="86" rx="4" fill={`url(#${uid}-view)`} />
            {/* Rule-of-thirds overlay + REC */}
            <g stroke="#FFFFFF" strokeWidth="0.7" opacity="0.28">
              <line x1="105" y1="79" x2="105" y2="165" />
              <line x1="149" y1="79" x2="149" y2="165" />
              <line x1="61" y1="107" x2="193" y2="107" />
              <line x1="61" y1="136" x2="193" y2="136" />
            </g>
            {/* Framing reticle corners */}
            <path d="M111 102 H103 V110 M143 102 H151 V110 M103 134 V142 H111 M151 134 V142 H143" stroke="#FBBF24" strokeWidth="1.5" />
            <circle cx="72" cy="90" r="3.2" fill="#EF4444" />
            <text x="80" y="93" fill="#FFFFFF" fontFamily="monospace" fontSize="7" fontWeight="700">4K 60</text>
            <text x="160" y="158" fill="#CBD5E1" fontFamily="monospace" fontSize="6.5">f/1.8</text>
            {/* Vertical strut */}
            <rect x="122" y="174" width="10" height="22" fill="#3F3F46" />
            <rect x="240" y="176" width="10" height="20" fill="#3F3F46" />
            <path d="M122 196 H250" stroke="#27272A" strokeWidth="7" strokeLinecap="round" />
            {/* Bi-Color LED Fill Panel */}
            <rect x="196" y="74" width="108" height="102" rx="12" fill="#23252C" stroke="#525866" strokeWidth="1.5" />
            <rect x="206" y="84" width="88" height="82" rx="6" fill={`url(#${uid}-panel)`} />
            {/* Micro-diffuser lens array */}
            <g fill="#FFFFFF" opacity="0.5">
              {[98, 114, 130, 146, 158].map((y) =>
                [219, 235, 251, 267, 281].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" />),
              )}
            </g>
            {/* Color temp dial on LED side */}
            <rect x="303" y="112" width="5" height="26" rx="2.5" fill="#71717A" />
          </svg>
        ),
      };

    case 'sensor':
      return {
        bgClass: 'bg-gradient-to-br from-[#ECEEEB] via-[#E3E7E2] to-[#D6DCD5] dark:from-[#181C19] dark:via-[#121613] dark:to-[#0D100E]',
        label: '37-in-1 Bento · 3.3V / 5V',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-tray`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#262930" />
                <stop offset="100%" stopColor="#14161A" />
              </linearGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="180" cy="222" rx="136" ry="16" fill={`url(#${uid}-shadow)`} />
            {/* Anti-static foam bento case */}
            <rect x="52" y="42" width="256" height="172" rx="14" fill={`url(#${uid}-tray)`} stroke="#4B5563" strokeWidth="1.5" />
            {/* Compartment dividers */}
            <g fill="#0D0F12">
              <rect x="64" y="54" width="76" height="72" rx="6" />
              <rect x="148" y="54" width="68" height="72" rx="6" />
              <rect x="224" y="54" width="72" height="72" rx="6" />
              <rect x="64" y="134" width="114" height="68" rx="6" />
              <rect x="186" y="134" width="110" height="68" rx="6" />
            </g>
            {/* Ultrasonic Sensor (HC-SR04) */}
            <rect x="74" y="68" width="56" height="44" rx="4" fill="#1D4ED8" />
            <circle cx="88" cy="90" r="12" fill="#D4D4D8" stroke="#71717A" strokeWidth="2" />
            <circle cx="88" cy="90" r="8" fill="#52525B" />
            <circle cx="116" cy="90" r="12" fill="#D4D4D8" stroke="#71717A" strokeWidth="2" />
            <circle cx="116" cy="90" r="8" fill="#52525B" />
            {/* PIR Motion Dome */}
            <circle cx="182" cy="90" r="24" fill="#166534" />
            <circle cx="182" cy="90" r="17" fill="#F4F4F5" />
            <path d="M167 90 H197 M182 75 V105 M171 79 L193 101 M193 79 L171 101" stroke="#D4D4D8" strokeWidth="1" />
            {/* Mini OLED Display Module */}
            <rect x="234" y="68" width="52" height="44" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
            <rect x="239" y="76" width="42" height="26" rx="2" fill="#020617" />
            <text x="244" y="92" fill="#38BDF8" fontFamily="monospace" fontSize="8" fontWeight="700">24.6°C</text>
            {/* BME280 + Hall + IR Breakout chips */}
            <rect x="76" y="148" width="40" height="38" rx="4" fill="#6D28D9" />
            <rect x="90" y="160" width="12" height="12" rx="1" fill="#E4E4E7" />
            <rect x="124" y="148" width="42" height="38" rx="4" fill="#0F766E" />
            <circle cx="145" cy="167" r="9" fill="#18181B" stroke="#F5C96B" strokeWidth="1.5" />
            {/* Multi-color DuPont jumper ribbon */}
            <g strokeWidth="5" strokeLinecap="round">
              <line x1="202" y1="150" x2="280" y2="150" stroke="#EF4444" />
              <line x1="202" y1="159" x2="280" y2="159" stroke="#F59E0B" />
              <line x1="202" y1="168" x2="280" y2="168" stroke="#10B981" />
              <line x1="202" y1="177" x2="280" y2="177" stroke="#3B82F6" />
              <line x1="202" y1="186" x2="280" y2="186" stroke="#A1A1AA" />
            </g>
            {/* Black header ends */}
            <rect x="196" y="146" width="10" height="44" rx="2" fill="#27272A" />
            <rect x="276" y="146" width="10" height="44" rx="2" fill="#27272A" />
          </svg>
        ),
      };

    case 'multimeter':
      return {
        bgClass: 'bg-gradient-to-br from-[#F1EFEA] via-[#E8E5DF] to-[#DCD7CF] dark:from-[#1E1D1B] dark:via-[#171614] dark:to-[#11100F]',
        label: 'True-RMS · CAT III 600V',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3B3D42" />
                <stop offset="100%" stopColor="#1A1B1F" />
              </linearGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Red & Black silicone test probe leads */}
            <path d="M206 196 C230 232 272 222 274 166 L274 88" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M168 196 C140 234 94 222 86 164 L86 92" stroke="#18181B" strokeWidth="5" strokeLinecap="round" fill="none" />
            {/* Test probes */}
            <rect x="268" y="64" width="12" height="58" rx="4" fill="#DC2626" />
            <polygon points="272,64 276,64 274,34" fill="#D4D4D8" />
            <rect x="80" y="66" width="12" height="58" rx="4" fill="#27272A" />
            <polygon points="84,66 88,66 86,36" fill="#D4D4D8" />
            <ellipse cx="180" cy="230" rx="68" ry="12" fill={`url(#${uid}-shadow)`} />
            {/* Rugged multimeter holster */}
            <rect x="122" y="28" width="116" height="196" rx="18" fill={`url(#${uid}-body)`} stroke="#D97706" strokeWidth="2.5" />
            {/* Inverted OLED Display */}
            <rect x="134" y="42" width="92" height="56" rx="6" fill="#09090B" stroke="#3F3F46" strokeWidth="1.2" />
            <text x="144" y="57" fill="#94A3B8" fontFamily="monospace" fontSize="7">AUTO · DC</text>
            <text x="143" y="84" fill="#34D399" fontFamily="monospace" fontSize="24" fontWeight="700" letterSpacing="1">
              3.30
            </text>
            <text x="208" y="84" fill="#34D399" fontFamily="monospace" fontSize="11" fontWeight="700">
              V
            </text>
            {/* Function keys */}
            <rect x="136" y="106" width="24" height="10" rx="3" fill="#52525B" />
            <rect x="168" y="106" width="24" height="10" rx="3" fill="#D97706" />
            <rect x="200" y="106" width="24" height="10" rx="3" fill="#52525B" />
            {/* Rotary selector dial */}
            <circle cx="180" cy="150" r="28" fill="#18181B" stroke="#52525B" strokeWidth="1.5" />
            <g fill="#D4D4D8" fontFamily="monospace" fontSize="6" fontWeight="700">
              <text x="146" y="132">V</text>
              <text x="206" y="132">Ω</text>
              <text x="142" y="172">mA</text>
              <text x="204" y="172">Hz</text>
            </g>
            <g transform="rotate(-32 180 150)">
              <rect x="174" y="124" width="12" height="52" rx="6" fill="#3F3F46" stroke="#71717A" strokeWidth="1" />
              <line x1="180" y1="128" x2="180" y2="140" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            </g>
            {/* Banana jack sockets */}
            <circle cx="148" cy="198" r="8" fill="#09090B" stroke="#DC2626" strokeWidth="2.5" />
            <circle cx="180" cy="198" r="8" fill="#09090B" stroke="#71717A" strokeWidth="2.5" />
            <circle cx="212" cy="198" r="8" fill="#09090B" stroke="#DC2626" strokeWidth="2.5" />
          </svg>
        ),
      };

    case 'solder':
      return {
        bgClass: 'bg-gradient-to-br from-[#F2EEEA] via-[#E9E1DA] to-[#DDD2C9] dark:from-[#211B18] dark:via-[#191412] dark:to-[#120E0D]',
        label: '65W USB-C PID · 350°C',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-iron`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#525866" />
                <stop offset="50%" stopColor="#262930" />
                <stop offset="100%" stopColor="#14161A" />
              </linearGradient>
              <linearGradient id={`${uid}-tip`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#D4D4D8" />
                <stop offset="70%" stopColor="#A1A1AA" />
                <stop offset="100%" stopColor="#F97316" />
              </linearGradient>
              <radialGradient id={`${uid}-heat`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F97316" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Heat glow at iron tip */}
            <circle cx="282" cy="86" r="36" fill={`url(#${uid}-heat)`} />
            {/* Brass wool cleaner cup */}
            <rect x="64" y="158" width="66" height="44" rx="8" fill="#27272A" stroke="#52525B" strokeWidth="1.5" />
            <ellipse cx="97" cy="158" rx="33" ry="10" fill="#B45309" />
            <path d="M74 158 Q84 142 94 156 Q104 140 116 156 Q122 146 124 158" stroke="#FBBF24" strokeWidth="2.5" fill="none" />
            {/* Solder wire spool */}
            <ellipse cx="242" cy="190" rx="44" ry="16" fill="#27272A" />
            <rect x="198" y="164" width="88" height="26" fill="#A1A1AA" />
            <g stroke="#71717A" strokeWidth="1.2">
              <line x1="198" y1="170" x2="286" y2="170" />
              <line x1="198" y1="176" x2="286" y2="176" />
              <line x1="198" y1="182" x2="286" y2="182" />
            </g>
            <ellipse cx="242" cy="164" rx="44" ry="14" fill="#3F3F46" stroke="#71717A" strokeWidth="1.2" />
            <ellipse cx="242" cy="164" rx="14" ry="5" fill="#18181B" />
            {/* USB-C Soldering Iron diagonally floating */}
            <g transform="rotate(-24 176 118)">
              {/* Body */}
              <rect x="68" y="102" width="136" height="26" rx="10" fill={`url(#${uid}-iron)`} stroke="#646B78" strokeWidth="1" />
              {/* Mini OLED readout */}
              <rect x="106" y="108" width="44" height="14" rx="3" fill="#09090B" />
              <text x="112" y="118.5" fill="#FB923C" fontFamily="monospace" fontSize="9" fontWeight="700">350°C</text>
              {/* Temp buttons */}
              <circle cx="164" cy="115" r="3.5" fill="#71717A" />
              <circle cx="176" cy="115" r="3.5" fill="#71717A" />
              {/* Knurled steel collar */}
              <rect x="204" y="106" width="18" height="18" rx="3" fill="#9CA3AF" />
              {/* Heater barrel + hot tip */}
              <rect x="222" y="111" width="54" height="8" rx="2" fill={`url(#${uid}-tip)`} />
              <polygon points="276,111 296,115 276,119" fill="#FB923C" />
              {/* USB-C end cap */}
              <rect x="62" y="109" width="7" height="12" rx="2" fill="#9CA3AF" />
            </g>
          </svg>
        ),
      };

    case 'motor':
      return {
        bgClass: 'bg-gradient-to-br from-[#ECEEEF] via-[#E1E5E8] to-[#D3D8DF] dark:from-[#1B1D22] dark:via-[#14171B] dark:to-[#0F1115]',
        label: '12V 300RPM · Metal Gearbox',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-steel`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9CA3AF" />
                <stop offset="40%" stopColor="#E5E7EB" />
                <stop offset="75%" stopColor="#6B7280" />
                <stop offset="100%" stopColor="#4B5563" />
              </linearGradient>
              <linearGradient id={`${uid}-gear`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#52525B" />
                <stop offset="45%" stopColor="#A1A1AA" />
                <stop offset="100%" stopColor="#27272A" />
              </linearGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="180" cy="212" rx="134" ry="15" fill={`url(#${uid}-shadow)`} />
            {[74, 134, 194, 254].map((x, idx) => (
              <g key={x} transform={`translate(${x}, ${idx % 2 === 0 ? 48 : 58})`}>
                {/* D-shaft */}
                <rect x="13" y="0" width="8" height="26" rx="1.5" fill="#D1D5DB" stroke="#6B7280" strokeWidth="1" />
                {/* Shaft collar */}
                <rect x="8" y="26" width="18" height="9" rx="2" fill="#52525B" />
                {/* Aluminum L-bracket wing */}
                <rect x="-4" y="34" width="42" height="5" rx="2" fill="#18181B" />
                {/* Planetary gearbox drum */}
                <rect x="0" y="39" width="34" height="36" rx="3" fill={`url(#${uid}-gear)`} stroke="#3F3F46" strokeWidth="1" />
                {/* Brushed steel motor cylinder */}
                <rect x="2" y="75" width="30" height="56" rx="2" fill={`url(#${uid}-steel)`} />
                {/* Spec band */}
                <rect x="2" y="96" width="30" height="10" fill="#18181B" opacity="0.72" />
                <text x="6" y="103.5" fill="#E4E4E7" fontFamily="monospace" fontSize="5.5">12V</text>
                {/* Encoder PCB cap */}
                <rect x="0" y="131" width="34" height="16" rx="3" fill="#0F766E" />
                <circle cx="17" cy="139" r="4" fill="#18181B" stroke="#F5C96B" strokeWidth="1" />
                {/* JST leads */}
                <line x1="11" y1="147" x2="11" y2="156" stroke="#EF4444" strokeWidth="2" />
                <line x1="17" y1="147" x2="17" y2="156" stroke="#EAB308" strokeWidth="2" />
                <line x1="23" y1="147" x2="23" y2="156" stroke="#18181B" strokeWidth="2" />
              </g>
            ))}
          </svg>
        ),
      };

    case 'lithium':
      return {
        bgClass: 'bg-gradient-to-br from-[#F0F1EE] via-[#E5E8E3] to-[#D7DDD5] dark:from-[#1B1D1B] dark:via-[#141714] dark:to-[#0F110F]',
        label: 'TP4056 USB-C · DW01A Guard',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-cell`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="48%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
              <linearGradient id={`${uid}-pcb`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#262930" />
                <stop offset="100%" stopColor="#111317" />
              </linearGradient>
            </defs>
            {/* 18650 lithium cell silhouette behind boards */}
            <rect x="66" y="160" width="228" height="48" rx="10" fill={`url(#${uid}-cell)`} />
            <rect x="292" y="172" width="10" height="24" rx="2" fill="#D4D4D8" />
            <rect x="58" y="172" width="8" height="24" rx="2" fill="#D4D4D8" />
            <text x="134" y="190" fill="#DBEAFE" fontFamily="monospace" fontSize="13" fontWeight="700" letterSpacing="1.5">
              18650 · 3.7V
            </text>
            {/* Fanned TP4056 charging modules */}
            {[-14, 0, 14].map((angle, i) => (
              <g key={angle} transform={`translate(${126 + i * 28}, ${48 + (i === 1 ? -8 : 4)}) rotate(${angle} 38 48)`}>
                <rect x="0" y="0" width="76" height="92" rx="6" fill={`url(#${uid}-pcb)`} stroke="#4B5563" strokeWidth="1.2" />
                {/* USB-C receptacle at top */}
                <rect x="22" y="-4" width="32" height="14" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
                {/* TP4056 IC */}
                <rect x="22" y="28" width="24" height="24" rx="2" fill="#3F444F" stroke="#71717A" strokeWidth="0.8" />
                {/* DW01A guard IC */}
                <rect x="26" y="60" width="16" height="12" rx="1.5" fill="#27272A" stroke="#71717A" strokeWidth="0.8" />
                {/* Status LEDs (red charging, blue full) */}
                <circle cx="58" cy="24" r="3" fill="#EF4444" />
                <circle cx="58" cy="36" r="3" fill="#3B82F6" />
                {/* Gold B+/B-/OUT solder pads */}
                <g fill="#F5C96B">
                  <circle cx="14" cy="82" r="4" />
                  <circle cx="30" cy="82" r="4" />
                  <circle cx="46" cy="82" r="4" />
                  <circle cx="62" cy="82" r="4" />
                </g>
              </g>
            ))}
          </svg>
        ),
      };

    case 'solar':
      return {
        bgClass: 'bg-gradient-to-br from-[#F3EFE6] via-[#E8E6E0] to-[#D6D9DE] dark:from-[#1C1C1B] dark:via-[#15171A] dark:to-[#0F1217]',
        label: '20W Monocrystalline · ETFE',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-cell`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="50%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#1E3A5F" />
              </linearGradient>
              <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <radialGradient id={`${uid}-sun`} cx="18%" cy="18%" r="48%">
                <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="70" cy="54" r="110" fill={`url(#${uid}-sun)`} />
            {/* Bi-fold woven canvas frame */}
            <rect x="42" y="54" width="134" height="156" rx="8" fill="#2A2D34" stroke="#4B5563" strokeWidth="1.5" />
            <rect x="184" y="54" width="134" height="156" rx="8" fill="#2A2D34" stroke="#4B5563" strokeWidth="1.5" />
            {/* Center canvas hinge */}
            <rect x="174" y="60" width="12" height="144" rx="2" fill="#18191D" />
            {/* Solar cells left & right */}
            {[54, 196].map((ox) => (
              <g key={ox}>
                {[0, 1, 2].map((col) =>
                  [0, 1, 2, 3].map((row) => (
                    <rect
                      key={`${col}-${row}`}
                      x={ox + col * 37}
                      y={66 + row * 33}
                      width="33"
                      height="29"
                      rx="2"
                      fill={`url(#${uid}-cell)`}
                      stroke="#64748B"
                      strokeWidth="0.6"
                    />
                  )),
                )}
                <rect x={ox} y={66} width="107" height="128" rx="2" fill={`url(#${uid}-sheen)`} />
              </g>
            ))}
            {/* USB-C regulated pouch tab */}
            <rect x="288" y="196" width="24" height="26" rx="4" fill="#18181B" stroke="#52525B" strokeWidth="1" />
            <circle cx="300" cy="209" r="3" fill="#22C55E" />
          </svg>
        ),
      };

    case 'bulb-plug':
      return {
        bgClass: 'bg-gradient-to-br from-[#F4F0E8] via-[#ECEAE4] to-[#DFE1E4] dark:from-[#201E1A] dark:via-[#18181A] dark:to-[#121316]',
        label: 'Matter · 2× Bulbs + 2× Plugs',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <radialGradient id={`${uid}-warm`} cx="50%" cy="46%" r="52%">
                <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${uid}-cool`} cx="50%" cy="46%" r="52%">
                <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#93C5FD" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${uid}-bulb-w`} cx="45%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="100%" stopColor="#FDE68A" />
              </radialGradient>
              <radialGradient id={`${uid}-bulb-c`} cx="45%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#DBEAFE" />
              </radialGradient>
            </defs>
            {/* Ambient glows */}
            <circle cx="118" cy="112" r="76" fill={`url(#${uid}-warm)`} />
            <circle cx="240" cy="112" r="76" fill={`url(#${uid}-cool)`} />
            {/* Warm A19 Smart Bulb */}
            <path d="M84 114 C84 74 152 74 152 114 C152 134 136 144 136 158 H100 C100 144 84 134 84 114 Z" fill={`url(#${uid}-bulb-w)`} stroke="#EAB308" strokeWidth="1" opacity="0.96" />
            <rect x="102" y="158" width="32" height="18" rx="3" fill="#E4E4E7" stroke="#A1A1AA" strokeWidth="1" />
            <path d="M104 176 H132 V186 L124 194 H112 L104 186 Z" fill="#9CA3AF" />
            {/* Cool Daylight A19 Smart Bulb */}
            <path d="M206 114 C206 74 274 74 274 114 C274 134 258 144 258 158 H222 C222 144 206 134 206 114 Z" fill={`url(#${uid}-bulb-c)`} stroke="#60A5FA" strokeWidth="1" opacity="0.96" />
            <rect x="224" y="158" width="32" height="18" rx="3" fill="#E4E4E7" stroke="#A1A1AA" strokeWidth="1" />
            <path d="M226 176 H254 V186 L246 194 H234 L226 186 Z" fill="#9CA3AF" />
            {/* Two Compact Smart Wall Plugs in foreground */}
            {[124, 188].map((px) => (
              <g key={px}>
                <rect x={px} y="168" width="54" height="54" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
                {/* Type-D / universal minimalist pin holes */}
                <circle cx={px + 27} cy="184" r="4" fill="#1E293B" />
                <circle cx={px + 18} cy="200" r="3.4" fill="#1E293B" />
                <circle cx={px + 36} cy="200" r="3.4" fill="#1E293B" />
                {/* Tiny status dot */}
                <circle cx={px + 44} cy="178" r="2.2" fill="#22C55E" />
              </g>
            ))}
          </svg>
        ),
      };

    case 'desk-lamp':
      return {
        bgClass: 'bg-gradient-to-br from-[#F3EFE8] via-[#EBE6DD] to-[#DFD9CE] dark:from-[#1F1D19] dark:via-[#181613] dark:to-[#11100E]',
        label: 'CRI 97+ · Stepless Dimmer',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-cone`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3F424A" />
                <stop offset="100%" stopColor="#18191D" />
              </linearGradient>
            </defs>
            {/* Desk horizon */}
            <line x1="34" y1="214" x2="326" y2="214" stroke="#71717A" strokeWidth="1" opacity="0.35" />
            {/* Soft warm pool of light */}
            <polygon points="164,74 282,74 316,214 134,214" fill={`url(#${uid}-cone)`} />
            <ellipse cx="225" cy="214" rx="88" ry="8" fill="#FDE68A" opacity="0.32" />
            {/* Weighted aluminum base */}
            <rect x="76" y="200" width="114" height="14" rx="7" fill={`url(#${uid}-metal)`} />
            {/* Touch dimmer strip */}
            <rect x="92" y="199" width="28" height="2.5" rx="1.2" fill="#FBBF24" />
            {/* Cantilever upright arm */}
            <line x1="106" y1="200" x2="128" y2="66" stroke="#23252C" strokeWidth="9" strokeLinecap="round" />
            {/* Precision brass pivot joint */}
            <circle cx="128" cy="66" r="8" fill="#D4A373" stroke="#23252C" strokeWidth="2.5" />
            {/* Horizontal luminaire blade */}
            <rect x="122" y="61" width="168" height="10" rx="5" fill="#1F2127" />
            {/* Glowing diffuser strip */}
            <rect x="164" y="69" width="118" height="3.5" rx="1.75" fill="#FEF3C7" />
          </svg>
        ),
      };

    case 'magnetic-bar':
      return {
        bgClass: 'bg-gradient-to-br from-[#F0EEEA] via-[#E5E2DC] to-[#D8D4CC] dark:from-[#1D1B18] dark:via-[#161513] dark:to-[#100F0E]',
        label: 'Snap-Mount · PIR Dusk Sensor',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-wash`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FCD34D" stopOpacity="0.6" />
                <stop offset="65%" stopColor="#FDE68A" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${uid}-bar`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D4D4D8" />
                <stop offset="50%" stopColor="#A1A1AA" />
                <stop offset="100%" stopColor="#52525B" />
              </linearGradient>
            </defs>
            {/* Scalloped downward wall wash */}
            <polygon points="56,112 304,112 332,226 28,226" fill={`url(#${uid}-wash)`} />
            {/* Magnetic wall puck mounts */}
            <rect x="92" y="84" width="28" height="8" rx="3" fill="#27272A" />
            <rect x="240" y="84" width="28" height="8" rx="3" fill="#27272A" />
            {/* Floating brushed aluminum light bar */}
            <rect x="44" y="92" width="272" height="20" rx="10" fill={`url(#${uid}-bar)`} stroke="#52525B" strokeWidth="1" />
            {/* Warm diffuser emitter */}
            <rect x="56" y="109" width="248" height="5" rx="2.5" fill="#FEF3C7" />
            {/* Center PIR dome */}
            <circle cx="180" cy="102" r="5" fill="#F4F4F5" stroke="#52525B" strokeWidth="1" />
            {/* USB-C charge cap on right */}
            <rect x="309" y="98" width="5" height="8" rx="2" fill="#27272A" />
          </svg>
        ),
      };

    case 'humidifier':
      return {
        bgClass: 'bg-gradient-to-br from-[#F2EFEA] via-[#E8E5DF] to-[#DCD9D2] dark:from-[#1B1D1D] dark:via-[#141717] dark:to-[#0F1112]',
        label: 'Ceramic 3L · Ultrasonic Mist',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-ceramic`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#DDD6CA" />
                <stop offset="35%" stopColor="#F5F2EC" />
                <stop offset="78%" stopColor="#CFC7B9" />
                <stop offset="100%" stopColor="#B8AFA0" />
              </linearGradient>
              <linearGradient id={`${uid}-mist`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1C1917" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1C1917" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="180" cy="222" rx="76" ry="12" fill={`url(#${uid}-shadow)`} />
            {/* Translucent rising vapor plume */}
            <path d="M178 92 C164 74 188 58 176 34 C194 46 198 70 186 92 Z" fill={`url(#${uid}-mist)`} />
            <path d="M172 90 C158 78 162 60 156 46 C172 56 176 74 180 90 Z" fill={`url(#${uid}-mist)`} opacity="0.7" />
            <path d="M188 92 C202 78 198 62 206 48 C194 58 188 74 184 92 Z" fill={`url(#${uid}-mist)`} opacity="0.65" />
            {/* Ceramic matte cylinder */}
            <path d="M126 112 C126 98 234 98 234 112 V208 C234 220 126 220 126 208 Z" fill={`url(#${uid}-ceramic)`} stroke="#BDB5A7" strokeWidth="1" />
            {/* Recessed top-fill dish */}
            <ellipse cx="180" cy="110" rx="54" ry="12" fill="#EAE4DA" stroke="#C4BCB0" strokeWidth="1" />
            <ellipse cx="180" cy="109" rx="16" ry="4" fill="#3F3F46" opacity="0.35" />
            {/* Minimalist seam line & warm aroma tray */}
            <path d="M126 144 C126 154 234 154 234 144" stroke="#B8AFA0" strokeWidth="1" />
            {/* Recessed touch button + subtle ice-blue RH indicator */}
            <circle cx="180" cy="196" r="4" fill="#27272A" opacity="0.5" />
            <circle cx="180" cy="196" r="1.8" fill="#38BDF8" />
          </svg>
        ),
      };

    case 'doorbell':
      return {
        bgClass: 'bg-gradient-to-br from-[#ECEEEF] via-[#E2E5E9] to-[#D4D8DF] dark:from-[#1A1C21] dark:via-[#14161A] dark:to-[#0E1014]',
        label: '2K HDR · Local microSD',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-plate`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#32353D" />
                <stop offset="50%" stopColor="#1E2026" />
                <stop offset="100%" stopColor="#111216" />
              </linearGradient>
              <radialGradient id={`${uid}-lens`} cx="38%" cy="34%" r="62%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.55" />
                <stop offset="45%" stopColor="#1E3A8A" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#05070B" />
              </radialGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Subtle fluted stone wall backdrop strips */}
            <g stroke="#000000" strokeOpacity="0.06" strokeWidth="1">
              {[90, 110, 130, 230, 250, 270].map((x) => (
                <line key={x} x1={x} y1="24" x2={x} y2="246" />
              ))}
            </g>
            <ellipse cx="180" cy="230" rx="54" ry="11" fill={`url(#${uid}-shadow)`} />
            {/* Matte obsidian vertical doorbell */}
            <rect x="136" y="34" width="88" height="190" rx="22" fill={`url(#${uid}-plate)`} stroke="#525866" strokeWidth="1.5" />
            {/* Upper 2K HDR lens module */}
            <circle cx="180" cy="86" r="24" fill="#090A0D" stroke="#3F444F" strokeWidth="2" />
            <circle cx="180" cy="86" r="14" fill={`url(#${uid}-lens)`} />
            <ellipse cx="175" cy="80" rx="3.5" ry="1.8" transform="rotate(-28 175 80)" fill="#FFFFFF" opacity="0.7" />
            {/* Motion IR array */}
            <rect x="164" y="122" width="32" height="5" rx="2.5" fill="#0B0C10" />
            {/* Speaker grille */}
            <g fill="#525866">
              {[136, 142].map((y) =>
                [162, 169, 176, 183, 190, 197].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />),
              )}
            </g>
            {/* Illuminated ring button */}
            <circle cx="180" cy="182" r="20" fill="#181A20" stroke="#60A5FA" strokeWidth="2" />
            <circle cx="180" cy="182" r="25" stroke="#60A5FA" strokeWidth="1" opacity="0.22" />
            <circle cx="180" cy="182" r="6" fill="#27272A" />
          </svg>
        ),
      };

    case 'lock':
      return {
        bgClass: 'bg-gradient-to-br from-[#EDEEEA] via-[#E2E4E0] to-[#D4D8D2] dark:from-[#1B1D1B] dark:via-[#141614] dark:to-[#0F110F]',
        label: '0.3s Fingerprint · Matter',
        render: (uid) => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id={`${uid}-esc`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2F3136" />
                <stop offset="50%" stopColor="#1B1C20" />
                <stop offset="100%" stopColor="#101114" />
              </linearGradient>
              <linearGradient id={`${uid}-handle`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#464952" />
                <stop offset="100%" stopColor="#1E2025" />
              </linearGradient>
              <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="180" cy="230" rx="56" ry="11" fill={`url(#${uid}-shadow)`} />
            {/* Vertical matte-black smart lock escutcheon */}
            <rect x="138" y="34" width="84" height="190" rx="20" fill={`url(#${uid}-esc)`} stroke="#525866" strokeWidth="1.5" />
            {/* Minimalist numeric touch dot keypad */}
            <g fill="#E4E4E7" opacity="0.65">
              {[66, 86, 106].map((y) =>
                [162, 180, 198].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" />),
              )}
              <circle cx="180" cy="126" r="2.2" />
            </g>
            {/* Subtle backlit lock status line */}
            <rect x="168" y="48" width="24" height="2.5" rx="1.25" fill="#22C55E" opacity="0.9" />
            {/* Lever handle with embedded capacitive fingerprint ring */}
            <rect x="150" y="148" width="128" height="28" rx="14" fill={`url(#${uid}-handle)`} stroke="#525866" strokeWidth="1" />
            <circle cx="176" cy="162" r="10.5" fill="#0F1115" stroke="#94A3B8" strokeWidth="1.8" />
            {/* Fingerprint ridge hint */}
            <path d="M172 162 A4 4 0 0 1 180 162 M174 165 A2.5 2.5 0 0 1 178 165" stroke="#60A5FA" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            {/* Concealed backup keyhole & USB-C emergency port */}
            <circle cx="180" cy="200" r="6" fill="#090A0D" stroke="#3F444F" strokeWidth="1" />
          </svg>
        ),
      };

    default:
      return {
        bgClass: 'bg-[#F1F1EF] dark:bg-[#17171B]',
        label: category,
        render: () => (
          <svg viewBox="0 0 360 270" className="h-full w-full" fill="none">
            <rect x="116" y="74" width="128" height="122" rx="18" className="fill-zinc-900/10 stroke-zinc-400 dark:fill-zinc-100/10 dark:stroke-zinc-600" strokeWidth="1.5" />
            <circle cx="180" cy="135" r="28" className="stroke-zinc-500 dark:stroke-zinc-400" strokeWidth="1.5" />
          </svg>
        ),
      };
  }
}

export function ProductMedia({ src, alt, category, name, className = '' }: ProductMediaProps) {
  const [failed, setFailed] = useState(false);
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const key = resolveArtwork(name);
  const scene = getScene(key, category);

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden ${scene.bgClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="flex h-full w-full items-center justify-center p-2 transition-transform duration-500 ease-out group-hover:scale-[1.04]">
        {scene.render(uid)}
      </div>
      <span className="pointer-events-none absolute bottom-3 left-3.5 font-mono text-[10px] tracking-[0.06em] text-zinc-600/80 dark:text-zinc-400/80">
        {scene.label}
      </span>
    </div>
  );
}
