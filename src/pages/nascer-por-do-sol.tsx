import React, {useCallback, useEffect, useRef, useState} from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {CtaNewsletter, Icon, MissionBadge} from '@site/src/components/identidade';
import styles from './nascer-por-do-sol.module.css';
import {
  declinacaoMagnetica,
  rumoVerdadeiro,
} from '@site/src/components/NascerPorDoSol/logica.mjs';

/**
 * Nascer e pôr do sol (2027-01-01, pedido de Josemalyson): utilidade
 * gratuita que mostra, para o lugar onde a pessoa está, a que horas o
 * sol nasce e se põe e em que direção olhar, com seta grande de bússola
 * que gira com o sensor do celular.
 *
 * Tudo é calculado no aparelho (algoritmo astronômico clássico, tipo
 * SunCalc): a localização nunca sai do navegador. A página precisa ser
 * HTTPS para o GPS e o sensor de orientação funcionarem — por isso vive
 * no site, e não como arquivo local.
 */

/* ---------- Cálculo solar ---------- */
const RAD = Math.PI / 180;
const DAY_MS = 86400000;
const J1970 = 2440588;
const J2000 = 2451545;
const OBLIQUITY = RAD * 23.4397;

function toDays(date: Date): number {
  return date.valueOf() / DAY_MS - 0.5 + J1970 - J2000;
}
function fromJulian(j: number): Date {
  return new Date((j + 0.5 - J1970) * DAY_MS);
}
function solarMeanAnomaly(d: number): number {
  return RAD * (357.5291 + 0.98560028 * d);
}
function eclipticLongitude(M: number): number {
  const C =
    RAD *
    (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  return M + C + RAD * 102.9372 + Math.PI;
}
function sunCoords(d: number): {dec: number; ra: number} {
  const M = solarMeanAnomaly(d);
  const L = eclipticLongitude(M);
  return {
    dec: Math.asin(Math.sin(L) * Math.sin(OBLIQUITY)),
    ra: Math.atan2(Math.sin(L) * Math.cos(OBLIQUITY), Math.cos(L)),
  };
}
function siderealTime(d: number, lw: number): number {
  return RAD * (280.16 + 360.9856235 * d) - lw;
}

/** Posição do sol: rumo na bússola (0=N, 90=L) e altura sobre o horizonte, em graus. */
function sunPosition(
  date: Date,
  lat: number,
  lon: number,
): {bearing: number; altitude: number} {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const c = sunCoords(d);
  const H = siderealTime(d, lw) - c.ra;
  const azFromSouth = Math.atan2(
    Math.sin(H),
    Math.cos(H) * Math.sin(phi) - Math.tan(c.dec) * Math.cos(phi),
  );
  let bearing = (azFromSouth / RAD + 180) % 360;
  if (bearing < 0) bearing += 360;
  const altitude =
    Math.asin(
      Math.sin(phi) * Math.sin(c.dec) +
        Math.cos(phi) * Math.cos(c.dec) * Math.cos(H),
    ) / RAD;
  return {bearing, altitude};
}

function julianCycle(d: number, lw: number): number {
  return Math.round(d - 0.0009 - lw / (2 * Math.PI));
}
function approxTransit(Ht: number, lw: number, n: number): number {
  return 0.0009 + (Ht + lw) / (2 * Math.PI) + n;
}
function solarTransitJ(ds: number, M: number, L: number): number {
  return J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
}
function hourAngle(h: number, phi: number, dec: number): number | null {
  const cosH =
    (Math.sin(h) - Math.sin(phi) * Math.sin(dec)) /
    (Math.cos(phi) * Math.cos(dec));
  if (cosH < -1 || cosH > 1) return null; // sol não cruza essa altura hoje
  return Math.acos(cosH);
}

type SunTimes = {
  sunrise: Date | null;
  sunset: Date | null;
  dawn: Date | null;
  dusk: Date | null;
  goldenMorningEnd: Date | null;
  goldenEveningStart: Date | null;
  solarNoon: Date;
};

/** Horários do dia para alturas do sol de -0,833° (horizonte), -6° (aurora/crepúsculo) e 6° (hora dourada). */
function sunTimes(date: Date, lat: number, lon: number): SunTimes {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const n = julianCycle(d, lw);
  const ds = approxTransit(0, lw, n);
  const M = solarMeanAnomaly(ds);
  const L = eclipticLongitude(M);
  const dec = Math.asin(Math.sin(L) * Math.sin(OBLIQUITY));
  const Jnoon = solarTransitJ(ds, M, L);

  function pair(angleDeg: number): [Date | null, Date | null] {
    const w = hourAngle(RAD * angleDeg, phi, dec);
    if (w === null) return [null, null];
    const a = approxTransit(w, lw, n);
    const Jset = solarTransitJ(a, M, L);
    const Jrise = Jnoon - (Jset - Jnoon);
    return [fromJulian(Jrise), fromJulian(Jset)];
  }
  const horizon = pair(-0.833);
  const dawnDusk = pair(-6);
  const golden = pair(6);
  return {
    sunrise: horizon[0],
    sunset: horizon[1],
    dawn: dawnDusk[0],
    dusk: dawnDusk[1],
    goldenMorningEnd: golden[0],
    goldenEveningStart: golden[1],
    solarNoon: fromJulian(Jnoon),
  };
}

/* ---------- Formatação ---------- */
const DIRS_PT = [
  'norte', 'norte-nordeste', 'nordeste', 'leste-nordeste', 'leste',
  'leste-sudeste', 'sudeste', 'sul-sudeste', 'sul', 'sul-sudoeste',
  'sudoeste', 'oeste-sudoeste', 'oeste', 'oeste-noroeste', 'noroeste',
  'norte-noroeste',
];
const DIRS_EN = [
  'north', 'north-northeast', 'northeast', 'east-northeast', 'east',
  'east-southeast', 'southeast', 'south-southeast', 'south',
  'south-southwest', 'southwest', 'west-southwest', 'west',
  'west-northwest', 'northwest', 'north-northwest',
];
function dirName(bearing: number, en: boolean): string {
  return (en ? DIRS_EN : DIRS_PT)[Math.round(bearing / 22.5) % 16];
}
function fmtTime(date: Date | null, en: boolean): string {
  if (!date) return '--:--';
  return date.toLocaleTimeString(en ? 'en-US' : 'pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
function fmtCoord(v: number, pos: string, neg: string, en: boolean): string {
  const num = Math.abs(v).toFixed(4);
  return (en ? num : num.replace('.', ',')) + '° ' + (v >= 0 ? pos : neg);
}
function fmtDuration(ms: number): string {
  const totalMin = Math.round(Math.abs(ms) / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return m + ' min';
  return h + 'h ' + (m < 10 ? '0' : '') + m + 'min';
}
function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  return x;
}
function polar(cx: number, cy: number, r: number, bearingDeg: number): [number, number] {
  const a = RAD * bearingDeg;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

type Place = {
  lat: number;
  lon: number;
  accuracy: number | null;
  source: 'gps' | 'manual';
};
type CompassEvent = DeviceOrientationEvent & {webkitCompassHeading?: number};

export default function NascerPorDoSol(): React.ReactElement {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';

  const [place, setPlace] = useState<Place | null>(null);
  const [day, setDay] = useState<Date>(() => startOfDay(new Date()));
  const [heading, setHeading] = useState<number | null>(null);
  const [compassOn, setCompassOn] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locatedOnce, setLocatedOnce] = useState(false);
  const [status, setStatus] = useState<{msg: string; error: boolean} | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [latInput, setLatInput] = useState('');
  const [lonInput, setLonInput] = useState('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  // null = segue o próximo evento; 'rise'/'set' = escolha explícita da pessoa
  const [choice, setChoice] = useState<'rise' | 'set' | null>(null);

  const headingRef = useRef<number | null>(null);
  const compassOnRef = useRef(false);
  const compassTriedRef = useRef(false);
  const alignedRef = useRef(false);
  const resultRef = useRef<HTMLElement | null>(null);

  /* Atualiza contagem e posição do sol a cada 30 s */
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const onOrientation = useCallback((e: CompassEvent) => {
    let h: number | null = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') {
      h = 360 - e.alpha;
      // Em paisagem o topo do aparelho gira junto: compensa o ângulo da tela
      const ang =
        (typeof screen !== 'undefined' && screen.orientation
          ? screen.orientation.angle
          : 0) || 0;
      h += ang;
    }
    if (h === null || Number.isNaN(h)) return;
    h = ((h % 360) + 360) % 360;
    const prev = headingRef.current;
    const diff =
      prev === null ? 999 : Math.abs(((h - prev + 540) % 360) - 180);
    if (diff > 1) {
      headingRef.current = h;
      setHeading(h);
    }
  }, []);

  const stopCompass = useCallback(() => {
    window.removeEventListener(
      'deviceorientationabsolute',
      onOrientation as EventListener,
    );
    window.removeEventListener('deviceorientation', onOrientation as EventListener);
    compassOnRef.current = false;
    setCompassOn(false);
    headingRef.current = null;
    setHeading(null);
    alignedRef.current = false;
  }, [onOrientation]);

  useEffect(() => stopCompass, [stopCompass]);

  const startCompass = useCallback(
    (auto: boolean) => {
      if (compassOnRef.current) return;
      if (auto && compassTriedRef.current) return;
      compassTriedRef.current = true;
      const start = () => {
        window.addEventListener(
          'deviceorientationabsolute',
          onOrientation as EventListener,
        );
        window.addEventListener('deviceorientation', onOrientation as EventListener);
        compassOnRef.current = true;
        setCompassOn(true);
        setTimeout(() => {
          if (compassOnRef.current && headingRef.current === null) {
            setStatus({
              msg: en
                ? 'The compass sensor did not respond on this device/browser. The arrow still shows the direction in degrees — use a compass app to orient yourself.'
                : 'O sensor de bússola não respondeu neste aparelho/navegador. A seta continua mostrando a direção em graus — use um app de bússola para se orientar.',
              error: true,
            });
          }
        }, 4000);
      };
      const DOE = (
        window as unknown as {
          DeviceOrientationEvent?: {
            requestPermission?: () => Promise<string>;
          };
        }
      ).DeviceOrientationEvent;
      if (DOE && typeof DOE.requestPermission === 'function') {
        DOE.requestPermission()
          .then((res) => {
            if (res === 'granted') start();
            else if (!auto)
              setStatus({
                msg: en
                  ? 'Motion sensor permission denied.'
                  : 'Permissão do sensor de movimento negada.',
                error: true,
              });
          })
          .catch(() => {
            if (!auto)
              setStatus({
                msg: en
                  ? 'Could not activate the compass sensor.'
                  : 'Não foi possível ativar o sensor de bússola.',
                error: true,
              });
          });
      } else if ('DeviceOrientationEvent' in window) {
        start();
      } else if (!auto) {
        setStatus({
          msg: en
            ? 'This device/browser does not expose a compass sensor.'
            : 'Este aparelho/navegador não expõe sensor de bússola.',
          error: true,
        });
      }
    },
    [en, onOrientation],
  );

  const scrollToResult = () => {
    setTimeout(() => {
      resultRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 50);
  };

  const locate = () => {
    startCompass(true); // liga a seta junto, no mesmo toque
    if (!('geolocation' in navigator)) {
      setStatus({
        msg: en
          ? 'This browser does not offer location. Enter the coordinates manually below.'
          : 'Este navegador não oferece localização. Informe as coordenadas manualmente abaixo.',
        error: true,
      });
      setManualOpen(true);
      return;
    }
    setLocating(true);
    setStatus({
      msg: en ? 'Waiting for the phone GPS…' : 'Aguardando o GPS do celular…',
      error: false,
    });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setLocatedOnce(true);
        setPlace({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          source: 'gps',
        });
        setStatus(null);
        scrollToResult();
      },
      (err) => {
        setLocating(false);
        let msg = en
          ? 'Could not get your location.'
          : 'Não consegui obter a localização.';
        if (err.code === 1)
          msg = en
            ? 'Location permission denied. Allow it in the browser settings or enter the coordinates manually below.'
            : 'Permissão de localização negada. Autorize nas configurações do navegador ou informe as coordenadas manualmente abaixo.';
        else if (err.code === 2)
          msg = en
            ? 'Location unavailable right now. Check the GPS or enter the coordinates manually below.'
            : 'Localização indisponível agora. Verifique o GPS ou informe as coordenadas manualmente abaixo.';
        else if (err.code === 3)
          msg = en
            ? 'The GPS took too long to respond. Try again, preferably under open sky.'
            : 'O GPS demorou demais para responder. Tente de novo, de preferência a céu aberto.';
        setStatus({msg, error: true});
        setManualOpen(true);
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 60000},
    );
  };

  const manualCalculate = () => {
    startCompass(true);
    const lat = parseFloat(latInput.replace(',', '.'));
    const lon = parseFloat(lonInput.replace(',', '.'));
    if (
      Number.isNaN(lat) ||
      Number.isNaN(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      setStatus({
        msg: en
          ? 'Invalid coordinates: latitude between −90 and 90, longitude between −180 and 180.'
          : 'Coordenadas inválidas: latitude entre −90 e 90, longitude entre −180 e 180.',
        error: true,
      });
      return;
    }
    setPlace({lat, lon, accuracy: null, source: 'manual'});
    setStatus(null);
    scrollToResult();
  };

  const shiftDay = (delta: number) => {
    const d = new Date(day);
    d.setDate(d.getDate() + delta);
    setDay(d);
  };

  /* ---------- Cálculos do dia e do próximo evento ---------- */
  const now = new Date(nowMs);
  let content: React.ReactNode = null;

  if (place) {
    const times = sunTimes(day, place.lat, place.lon);
    const risePos = times.sunrise
      ? sunPosition(times.sunrise, place.lat, place.lon)
      : null;
    const setPos = times.sunset
      ? sunPosition(times.sunset, place.lat, place.lon)
      : null;
    const isToday = sameDay(day, now);
    const nowPos = isToday ? sunPosition(now, place.lat, place.lon) : null;

    const todayTimes = sunTimes(startOfDay(now), place.lat, place.lon);
    const tomorrow = startOfDay(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = sunTimes(tomorrow, place.lat, place.lon);
    const events = (
      [
        {kind: 'rise' as const, at: todayTimes.sunrise},
        {kind: 'set' as const, at: todayTimes.sunset},
        {kind: 'rise' as const, at: tomorrowTimes.sunrise},
        {kind: 'set' as const, at: tomorrowTimes.sunset},
      ] as {kind: 'rise' | 'set'; at: Date | null}[]
    )
      .filter(
        (e): e is {kind: 'rise' | 'set'; at: Date} =>
          e.at !== null && e.at > now,
      )
      .sort((a, b) => a.at.getTime() - b.at.getTime());

    const next = events.length ? events[0] : null;
    // As DUAS opções ficam sempre evidentes e selecionáveis: sem escolha
    // explícita a seta segue o próximo evento; tocando em Nascer ou Pôr,
    // a seta passa a apontar para o evento escolhido — mesmo que ele já
    // tenha passado hoje (aí vale o mesmo evento de amanhã).
    const targetKind: 'rise' | 'set' | null =
      choice ?? (next ? next.kind : null);
    const chosenDayAt =
      targetKind === 'rise' ? times.sunrise : targetKind === 'set' ? times.sunset : null;
    const chosenTomorrowAt =
      targetKind === 'rise'
        ? tomorrowTimes.sunrise
        : targetKind === 'set'
          ? tomorrowTimes.sunset
          : null;
    const chosenPassedToday =
      isToday && chosenDayAt !== null && chosenDayAt <= now;
    const targetAt = chosenPassedToday ? chosenTomorrowAt : chosenDayAt;
    const targetPos = targetAt
      ? sunPosition(targetAt, place.lat, place.lon)
      : null;
    const targetBearing = targetPos ? targetPos.bearing : null;
    // O sensor entrega rumo em norte MAGNÉTICO e o azimute do sol é em
    // norte VERDADEIRO: corrige pela declinação do lugar (WMM2025,
    // automática em qualquer lugar do mundo) antes de comparar.
    const declinacao = declinacaoMagnetica(place.lat, place.lon, now);
    const trueHeading =
      heading !== null ? rumoVerdadeiro(heading, declinacao) : null;
    const rel =
      targetBearing !== null && trueHeading !== null
        ? ((targetBearing - trueHeading + 540) % 360) - 180
        : null;
    const aligned = rel !== null && Math.abs(rel) <= 6;

    const dayName = day.toLocaleDateString(en ? 'en-US' : 'pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    const iso =
      day.getFullYear() +
      '-' +
      String(day.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(day.getDate()).padStart(2, '0');

    const cells: [string, string][] = [
      [
        en ? 'Solar noon (sun at its highest)' : 'Meio-dia solar (sol mais alto)',
        fmtTime(times.solarNoon, en),
      ],
    ];
    if (times.sunrise && times.sunset) {
      cells.push([
        en ? 'Day length' : 'Duração do dia',
        fmtDuration(times.sunset.getTime() - times.sunrise.getTime()),
      ]);
    }
    cells.push([
      en ? 'Dawn (first light)' : 'Aurora (primeira luz)',
      fmtTime(times.dawn, en),
    ]);
    cells.push([
      en ? 'Dusk (last light)' : 'Crepúsculo (última luz)',
      fmtTime(times.dusk, en),
    ]);
    if (isToday && nowPos) {
      cells.push([
        en ? 'Sun now: direction' : 'Sol agora: direção',
        dirName(nowPos.bearing, en) + ' · ' + Math.round(nowPos.bearing) + '°',
      ]);
      cells.push([
        en ? 'Sun now: height' : 'Sol agora: altura',
        nowPos.altitude > 0
          ? Math.round(nowPos.altitude) +
            (en ? '° above the horizon' : '° acima do horizonte')
          : Math.abs(Math.round(nowPos.altitude)) +
            (en ? '° below the horizon' : '° abaixo do horizonte'),
      ]);
    }

    const what =
      targetKind === 'rise'
        ? en
          ? 'sunrise'
          : 'nascer do sol'
        : en
          ? 'sunset'
          : 'pôr do sol';
    let guide: string | null = null;
    if (targetBearing !== null) {
      if (trueHeading === null) {
        guide = en
          ? 'Sun arrow: look toward ' +
            dirName(targetBearing, en) +
            ' · ' +
            Math.round(targetBearing) +
            '°'
          : 'Seta do ' +
            what +
            ': olhe para ' +
            dirName(targetBearing, en) +
            ' · ' +
            Math.round(targetBearing) +
            '°';
      } else if (aligned) {
        guide = en
          ? 'This is it! Look at the horizon — the ' + what + ' is in that direction.'
          : 'É aqui! Olhe para o horizonte — é nessa direção o ' + what + '.';
      } else if (rel !== null) {
        guide = en
          ? 'Turn ' +
            Math.round(Math.abs(rel)) +
            '° to the ' +
            (rel > 0 ? 'right' : 'left') +
            ' to find the ' +
            what
          : 'Vire ' +
            Math.round(Math.abs(rel)) +
            '° para a ' +
            (rel > 0 ? 'direita' : 'esquerda') +
            ' para encontrar o ' +
            what;
      }
    }

    content = (
      <section ref={resultRef} className={styles.result} aria-live="polite">
        <div
          className={styles.selector}
          role="group"
          aria-label={en ? 'Choose sunrise or sunset' : 'Escolha nascer ou pôr do sol'}>
          {(
            [
              {
                kind: 'rise' as const,
                label: en ? 'Sunrise' : 'Nascer do sol',
                at: times.sunrise,
                pos: risePos,
                cls: styles.selectorRise,
              },
              {
                kind: 'set' as const,
                label: en ? 'Sunset' : 'Pôr do sol',
                at: times.sunset,
                pos: setPos,
                cls: styles.selectorSet,
              },
            ]
          ).map((opt) => (
            <button
              key={opt.kind}
              type="button"
              className={
                styles.selectorBtn +
                ' ' +
                opt.cls +
                (targetKind === opt.kind ? ' ' + styles.selectorActive : '')
              }
              aria-pressed={targetKind === opt.kind}
              onClick={() => {
                alignedRef.current = false;
                setChoice(opt.kind);
              }}>
              <span className={styles.selectorLabel}>{opt.label}</span>
              <span className={styles.selectorTime}>{fmtTime(opt.at, en)}</span>
              <span className={styles.selectorDir}>
                {opt.pos
                  ? dirName(opt.pos.bearing, en) +
                    ' · ' +
                    Math.round(opt.pos.bearing) +
                    '°'
                  : en
                    ? 'does not happen this day'
                    : 'não acontece neste dia'}
              </span>
              {next && next.kind === opt.kind && (
                <span className={styles.selectorNext}>
                  {en ? 'next event' : 'próximo evento'}
                </span>
              )}
              <span className={styles.selectorHint}>
                {targetKind === opt.kind
                  ? en
                    ? 'Arrow pointing here'
                    : 'Seta apontando para cá'
                  : en
                    ? 'Tap to point the arrow here'
                    : 'Toque para apontar a seta para cá'}
              </span>
            </button>
          ))}
        </div>
        <div className={styles.hero}>
          <div className={styles.where}>
            {fmtCoord(place.lat, 'N', 'S', en) +
              ' · ' +
              fmtCoord(place.lon, 'E', en ? 'W' : 'O', en) +
              (place.accuracy
                ? (en ? ' · accuracy ±' : ' · precisão ±') +
                  Math.round(place.accuracy) +
                  ' m'
                : '') +
              (place.source === 'manual'
                ? en
                  ? ' · coordinates entered manually'
                  : ' · coordenadas informadas'
                : '') +
              (en
                ? ' · magnetic declination ' +
                  Math.abs(declinacao).toFixed(1) +
                  '° ' +
                  (declinacao < 0 ? 'W' : 'E') +
                  ' corrected (WMM2025)'
                : ' · declinação magnética de ' +
                  Math.abs(declinacao).toFixed(1).replace('.', ',') +
                  '° ' +
                  (declinacao < 0 ? 'O' : 'L') +
                  ' corrigida (WMM2025)')}
          </div>
          {targetKind && targetAt && targetPos ? (
            <>
              <div
                className={
                  styles.nextLabel +
                  ' ' +
                  (targetKind === 'rise' ? styles.riseText : styles.setText)
                }>
                {(targetKind === 'rise'
                  ? en
                    ? 'Sunrise'
                    : 'Nascer do sol'
                  : en
                    ? 'Sunset'
                    : 'Pôr do sol') +
                  (choice === null
                    ? en
                      ? ' · next event'
                      : ' · próximo evento'
                    : en
                      ? ' · selected'
                      : ' · selecionado')}
              </div>
              <div className={styles.countdown}>
                {targetAt > now
                  ? (en ? 'in ' : 'em ') +
                    fmtDuration(targetAt.getTime() - now.getTime())
                  : fmtTime(targetAt, en)}
              </div>
              <div className={styles.nextDetail}>
                {(chosenPassedToday
                  ? (en ? 'Today it was at ' : 'Hoje foi às ') +
                    fmtTime(chosenDayAt, en) +
                    (en ? ' · tomorrow at ' : ' · amanhã às ') +
                    fmtTime(targetAt, en)
                  : (sameDay(targetAt, now)
                      ? en
                        ? 'Today'
                        : 'Hoje'
                      : dayName) +
                    (en ? ' at ' : ' às ') +
                    fmtTime(targetAt, en)) +
                  (en ? ' · look toward ' : ' · olhe para ') +
                  dirName(targetPos.bearing, en) +
                  ' (' +
                  Math.round(targetPos.bearing) +
                  (en ? '° on the compass)' : '° na bússola)') +
                  (targetKind === 'rise'
                    ? (en ? ' · golden hour until ' : ' · hora dourada até ') +
                      fmtTime(
                        chosenPassedToday
                          ? tomorrowTimes.goldenMorningEnd
                          : times.goldenMorningEnd,
                        en,
                      )
                    : (en ? ' · golden hour from ' : ' · hora dourada desde ') +
                      fmtTime(
                        chosenPassedToday
                          ? tomorrowTimes.goldenEveningStart
                          : times.goldenEveningStart,
                        en,
                      ))}
              </div>
            </>
          ) : (
            <>
              <div className={styles.nextLabel}>{en ? 'Sun' : 'Sol'}</div>
              <div className={styles.countdown}>—</div>
              <div className={styles.nextDetail}>
                {en
                  ? 'In this place the sun neither rises nor sets in this period (polar day or night).'
                  : 'Neste lugar o sol não nasce nem se põe neste período (dia ou noite polar).'}
              </div>
            </>
          )}
        </div>

        <div className={styles.compassWrap}>
          <Compass
            en={en}
            riseBearing={risePos ? risePos.bearing : null}
            setBearing={setPos ? setPos.bearing : null}
            nowPos={nowPos}
            heading={trueHeading}
            targetBearing={targetBearing}
            targetKind={targetKind}
            aligned={aligned}
          />
          {guide !== null && (
            <p
              className={styles.guide + (aligned ? ' ' + styles.guideAligned : '')}
              aria-live="polite">
              {guide}
            </p>
          )}
          <p className={styles.compassNote}>
            {trueHeading !== null ? (
              <>
                {en ? 'You are pointing ' : 'Você está apontando para '}
                <strong>
                  {dirName(trueHeading, en)} ({Math.round(trueHeading)}°)
                </strong>
                {en
                  ? '. Turn your body following the arrow until it points up.'
                  : '. Gire o corpo seguindo a seta até ela apontar para cima.'}
              </>
            ) : en ? (
              'The golden marker is sunrise, the orange one is sunset' +
              (nowPos && nowPos.altitude > -1
                ? ', and the yellow circle is the sun right now'
                : '') +
              '. Tap “Turn on the arrow” so it rotates with your phone.'
            ) : (
              'O marcador dourado é o nascer, o laranja é o pôr' +
              (nowPos && nowPos.altitude > -1
                ? ' e o círculo amarelo é o sol agora'
                : '') +
              '. Toque em “Ativar a seta” para ela girar junto com o celular.'
            )}
          </p>
          <button
            className={styles.compassBtn}
            type="button"
            aria-pressed={compassOn}
            onClick={() => {
              if (compassOn) stopCompass();
              else startCompass(false);
            }}>
            {compassOn
              ? en
                ? 'Arrow on — turn the phone following the arrow (tap to turn off)'
                : 'Seta ativada — gire o celular seguindo a seta (toque para desligar)'
              : en
                ? 'Turn on the arrow — phone compass'
                : 'Ativar a seta — bússola do celular'}
          </button>
        </div>

        <div className={styles.cards}>
          <article className={styles.card + ' ' + styles.cardRise}>
            <div className={styles.cardTag + ' ' + styles.riseText}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="square"
                aria-hidden="true">
                <path d="M5 18a7 7 0 0 1 14 0" />
                <path d="M12 5V2M4.9 8.9 3 7M19.1 8.9 21 7M2 21h20" />
              </svg>
              {en ? 'Sunrise' : 'Nascer do sol'}
            </div>
            <div className={styles.cardTime}>{fmtTime(times.sunrise, en)}</div>
            <div className={styles.cardDir}>
              {risePos
                ? (en ? 'Look toward ' : 'Olhe para ') +
                  dirName(risePos.bearing, en) +
                  ' · ' +
                  Math.round(risePos.bearing) +
                  '°'
                : en
                  ? 'Does not rise here on this day'
                  : 'Não nasce neste dia aqui'}
            </div>
            <div className={styles.cardSub}>
              {(en ? 'First light (dawn): ' : 'Primeira luz (aurora): ') +
                fmtTime(times.dawn, en)}
              <br />
              {(en ? 'Golden hour until ' : 'Hora dourada até ') +
                fmtTime(times.goldenMorningEnd, en)}
            </div>
          </article>
          <article className={styles.card + ' ' + styles.cardSet}>
            <div className={styles.cardTag + ' ' + styles.setText}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="square"
                aria-hidden="true">
                <path d="M5 18a7 7 0 0 1 14 0" />
                <path d="M12 2v3M4.9 7 3 8.9M19.1 7 21 8.9M2 21h20" />
              </svg>
              {en ? 'Sunset' : 'Pôr do sol'}
            </div>
            <div className={styles.cardTime}>{fmtTime(times.sunset, en)}</div>
            <div className={styles.cardDir}>
              {setPos
                ? (en ? 'Look toward ' : 'Olhe para ') +
                  dirName(setPos.bearing, en) +
                  ' · ' +
                  Math.round(setPos.bearing) +
                  '°'
                : en
                  ? 'Does not set here on this day'
                  : 'Não se põe neste dia aqui'}
            </div>
            <div className={styles.cardSub}>
              {(en ? 'Golden hour from ' : 'Hora dourada desde ') +
                fmtTime(times.goldenEveningStart, en)}
              <br />
              {(en ? 'Last light (dusk): ' : 'Última luz (crepúsculo): ') +
                fmtTime(times.dusk, en)}
            </div>
          </article>
        </div>

        <div className={styles.daybar}>
          <button
            type="button"
            onClick={() => shiftDay(-1)}
            aria-label={en ? 'Previous day' : 'Dia anterior'}>
            ‹
          </button>
          <div className={styles.dayLabel}>
            {isToday ? (en ? 'Today' : 'Hoje') : dayName}
            <small>
              {isToday ? dayName : en ? 'times for this day' : 'horários deste dia'}
            </small>
          </div>
          <input
            type="date"
            value={iso}
            aria-label={en ? 'Pick another date' : 'Escolher outra data'}
            onChange={(e) => {
              const parts = e.target.value.split('-');
              if (parts.length !== 3) return;
              setDay(
                new Date(+parts[0], +parts[1] - 1, +parts[2], 12, 0, 0),
              );
            }}
          />
          <button
            type="button"
            onClick={() => shiftDay(1)}
            aria-label={en ? 'Next day' : 'Próximo dia'}>
            ›
          </button>
        </div>

        <div className={styles.details}>
          <h2>{en ? 'Day details' : 'Detalhes do dia'}</h2>
          <div className={styles.detailGrid}>
            {cells.map(([k, v]) => (
              <div key={k} className={styles.cell}>
                <div className={styles.cellKey}>{k}</div>
                <div className={styles.cellValue}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        <button className={styles.ghost} type="button" onClick={locate}>
          {en ? 'Update location' : 'Atualizar localização'}
          <br />
          <small>{en ? 'if you moved to another place' : 'se você mudou de lugar'}</small>
        </button>

        <AlignmentVibration aligned={aligned} alignedRef={alignedRef} />
      </section>
    );
  }

  return (
    <Layout
      title={en ? 'Sunrise and sunset — compass arrow' : 'Nascer e pôr do sol — seta de bússola'}
      description={
        en
          ? 'Free tool: sunrise and sunset times and directions for where you are, with a big compass arrow that rotates with your phone. Calculated on your device; your location never leaves the browser.'
          : 'Ferramenta gratuita: horários e direções do nascer e do pôr do sol para onde você está, com seta grande de bússola que gira com o celular. Cálculo no aparelho; sua localização nunca sai do navegador.'
      }>
      <main className={`container margin-vert--lg ${styles.main}`}>
        <p className={styles.badgeRow}>
          <MissionBadge>
            {en
              ? 'Free utility · calculated on your device'
              : 'Utilidade gratuita · cálculo no aparelho'}
          </MissionBadge>
        </p>
        <h1 className="titulo-pagina">
          <Icon name="sol" size={30} /> {en ? 'Sunrise and sunset' : 'Nascer e pôr do sol'}
        </h1>
        <p className={styles.lead}>
          {en ? (
            <>
              Tap the button and see, <strong>for the place where you are</strong>,
              what time the sun rises and sets today — and{' '}
              <strong>which direction</strong> to look to watch it with your family.
            </>
          ) : (
            <>
              Toque no botão e veja, <strong>para o lugar onde você está</strong>, a
              que horas o sol nasce e se põe hoje — e{' '}
              <strong>em que direção</strong> olhar para contemplar com a família.
            </>
          )}
        </p>

        <button
          className={styles.locate}
          type="button"
          onClick={locate}
          disabled={locating}>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="square"
            aria-hidden="true">
            <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="7.5" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          <span>
            {locating
              ? en
                ? 'Finding your location…'
                : 'Buscando sua localização…'
              : locatedOnce
                ? en
                  ? 'Update my location'
                  : 'Atualizar minha localização'
                : en
                  ? 'Use my location'
                  : 'Usar minha localização'}
          </span>
        </button>
        <p
          className={styles.status + (status?.error ? ' ' + styles.statusError : '')}
          role="status"
          aria-live="polite">
          {status ? status.msg : ''}
        </p>

        {content}

        <details
          className={styles.manual}
          open={manualOpen}
          onToggle={(e) => setManualOpen(e.currentTarget.open)}>
          <summary>
            {en ? 'Enter coordinates manually' : 'Informar coordenadas manualmente'}
          </summary>
          <p>
            {en
              ? 'Use this if GPS is unavailable or to plan for another place. Example: latitude −7.11 and longitude −34.98.'
              : 'Use se o GPS não estiver disponível ou para planejar outro lugar. Exemplo: latitude −7,11 e longitude −34,98.'}
          </p>
          <div className={styles.manualRow}>
            <label>
              Latitude
              <input
                type="text"
                inputMode="decimal"
                placeholder={en ? '-7.11' : '-7,11'}
                autoComplete="off"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
              />
            </label>
            <label>
              Longitude
              <input
                type="text"
                inputMode="decimal"
                placeholder={en ? '-34.98' : '-34,98'}
                autoComplete="off"
                value={lonInput}
                onChange={(e) => setLonInput(e.target.value)}
              />
            </label>
            <button type="button" onClick={manualCalculate}>
              {en ? 'Calculate' : 'Calcular'}
            </button>
          </div>
        </details>

        <section className={styles.how}>
          <h2>{en ? 'How to use it on the spot' : 'Como usar na hora'}</h2>
          <ul>
            <li>
              {en ? (
                <>
                  <strong>Direction</strong> is the compass bearing: 0° north, 90°
                  east, 180° south, 270° west. Sunrise is on the east side and
                  sunset on the west side, shifted a little with the time of year.
                </>
              ) : (
                <>
                  <strong>Direção</strong> é o rumo na bússola: 0° norte, 90° leste,
                  180° sul, 270° oeste. O nascer fica no lado leste e o pôr no lado
                  oeste, um pouco deslocados conforme a época do ano.
                </>
              )}
            </li>
            <li>
              {en ? (
                <>
                  Pick <strong>Sunrise</strong> or <strong>Sunset</strong> in the two big buttons at the top — the <strong>big arrow</strong> in the center of the compass then points where to look for the chosen event. With the phone compass on (it turns on together with
                  location), turn your body following the arrow: when it points up
                  and turns green, you are looking at the right spot on the horizon.
                </>
              ) : (
                <>
                  Escolha <strong>Nascer do sol</strong> ou <strong>Pôr do sol</strong> nos dois botões grandes no topo — a <strong>seta grande</strong> no centro da bússola passa a apontar para onde olhar no evento escolhido. Com a bússola do celular ativada (ela liga junto com a
                  localização), gire o corpo seguindo a seta: quando ela ficar
                  apontando para cima e verde, você estará olhando para o ponto certo
                  do horizonte.
                </>
              )}
            </li>
            <li>
              {en ? (
                <>
                  Arrive about <strong>20 minutes early</strong>: the golden light
                  (golden hour) starts before sunset and continues after sunrise.
                </>
              ) : (
                <>
                  Chegue uns <strong>20 minutos antes</strong>: a luz dourada (hora
                  dourada) começa antes do pôr e continua depois do nascer.
                </>
              )}
            </li>
            <li>
              {en
                ? 'Buildings, hills, and trees can hide the sun disc a few minutes before the calculated time, which assumes a clear horizon.'
                : 'Prédios, morros e árvores podem esconder o disco do sol alguns minutos antes do horário calculado, que vale para horizonte livre.'}
            </li>
          </ul>
        </section>

        <p className={styles.foot}>
          {en
            ? 'Times are calculated on your own device from the coordinates, without sending your location to any server. Typical accuracy is about 1 minute.'
            : 'Os horários são calculados no próprio aparelho a partir das coordenadas, sem enviar sua localização para nenhum servidor. Precisão típica de cerca de 1 minuto.'}
        </p>

        <CtaNewsletter origem="nascer-por-do-sol" en={en} />
      </main>
    </Layout>
  );
}

/** Vibra uma vez ao entrar no alinhamento (seta para cima, verde). */
function AlignmentVibration({
  aligned,
  alignedRef,
}: {
  aligned: boolean;
  alignedRef: React.MutableRefObject<boolean>;
}): null {
  useEffect(() => {
    if (aligned && !alignedRef.current && navigator.vibrate) {
      navigator.vibrate(80);
    }
    alignedRef.current = aligned;
  }, [aligned, alignedRef]);
  return null;
}

/**
 * Bússola: mostrador que gira com o rumo do celular, arco do caminho do
 * sol, marcadores de nascer/pôr com graus, sol agora e a seta grande do
 * próximo evento. Alinhada com o topo da tela = olhando para o ponto certo.
 */
function Compass({
  en,
  riseBearing,
  setBearing,
  nowPos,
  heading,
  targetBearing,
  targetKind,
  aligned,
}: {
  en: boolean;
  riseBearing: number | null;
  setBearing: number | null;
  nowPos: {bearing: number; altitude: number} | null;
  heading: number | null;
  targetBearing: number | null;
  targetKind: 'rise' | 'set' | null;
  aligned: boolean;
}): React.ReactElement {
  const cx = 180;
  const cy = 180;
  const R = 158;
  const rotate = heading === null ? 0 : -heading;

  const ticks: React.ReactNode[] = [];
  for (let b = 0; b < 360; b += 15) {
    const major = b % 90 === 0;
    const mid = b % 45 === 0;
    const r1 = R - (major ? 18 : mid ? 13 : 8);
    const [x1, y1] = polar(cx, cy, r1, b);
    const [x2, y2] = polar(cx, cy, R, b);
    ticks.push(
      <line
        key={b}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        style={{stroke: 'var(--subtle)'}}
        strokeWidth={major ? 2.4 : 1.2}
        opacity={major ? 0.9 : 0.55}
      />,
    );
  }

  const labels: [number, string][] = en
    ? [
        [0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'],
        [180, 'S'], [225, 'SW'], [270, 'W'], [315, 'NW'],
      ]
    : [
        [0, 'N'], [45, 'NE'], [90, 'L'], [135, 'SE'],
        [180, 'S'], [225, 'SO'], [270, 'O'], [315, 'NO'],
      ];

  function marker(
    bearing: number | null,
    colorVar: string,
  ): React.ReactNode {
    if (bearing === null) return null;
    const tip = polar(cx, cy, R + 2, bearing);
    const baseL = polar(cx, cy, R - 22, bearing - 4.5);
    const baseR = polar(cx, cy, R - 22, bearing + 4.5);
    const lp = polar(cx, cy, R - 62, bearing);
    return (
      <g key={colorVar}>
        <polygon
          points={`${tip[0]},${tip[1]} ${baseL[0]},${baseL[1]} ${baseR[0]},${baseR[1]}`}
          style={{fill: colorVar}}
        />
        <text
          x={lp[0]}
          y={lp[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={15}
          fontWeight={800}
          style={{fill: colorVar}}
          transform={`rotate(${-rotate} ${lp[0]} ${lp[1]})`}>
          {Math.round(bearing)}°
        </text>
      </g>
    );
  }

  let arc: React.ReactNode = null;
  if (riseBearing !== null && setBearing !== null) {
    const sweep = (setBearing - riseBearing + 360) % 360;
    const largeArc = sweep > 180 ? 1 : 0;
    const p1 = polar(cx, cy, R - 26, riseBearing);
    const p2 = polar(cx, cy, R - 26, setBearing);
    arc = (
      <path
        d={`M ${p1[0]} ${p1[1]} A ${R - 26} ${R - 26} 0 ${largeArc} 1 ${p2[0]} ${p2[1]}`}
        fill="none"
        stroke="url(#sol-sky-arc)"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.75}
      />
    );
  }

  const sunNow =
    nowPos && nowPos.altitude > -1 ? polar(cx, cy, R - 26, nowPos.bearing) : null;

  const arrowRel =
    targetBearing === null
      ? null
      : heading === null
        ? targetBearing
        : targetBearing - heading;
  const arrowColor = aligned
    ? 'var(--accent)'
    : targetKind === 'rise'
      ? 'var(--sol-nascer)'
      : 'var(--sol-por)';

  return (
    <svg
      className={styles.compass}
      viewBox="0 0 360 360"
      role="img"
      aria-label={
        en
          ? 'Compass with a big arrow pointing where to look to see the sunrise or sunset'
          : 'Bússola com uma seta apontando para onde olhar para ver o nascer ou o pôr do sol'
      }>
      <defs>
        <linearGradient id="sol-sky-arc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{stopColor: 'var(--sol-nascer)'}} />
          <stop offset="100%" style={{stopColor: 'var(--sol-por)'}} />
        </linearGradient>
      </defs>
      <circle
        cx={cx}
        cy={cy}
        r={R + 8}
        style={{fill: 'var(--surface)', stroke: 'var(--hairline-strong)'}}
        strokeWidth={1.5}
      />
      <g transform={`rotate(${rotate} ${cx} ${cy})`}>
        {arc}
        {ticks}
        {labels.map(([b, label]) => {
          const p = polar(cx, cy, R - 38, b);
          return (
            <text
              key={label}
              x={p[0]}
              y={p[1]}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={label.length === 1 ? 24 : 16}
              fontWeight={label === 'N' ? 800 : 600}
              style={{
                fill: label === 'N' ? 'var(--sol-por)' : 'var(--subtle)',
              }}
              transform={`rotate(${-rotate} ${p[0]} ${p[1]})`}>
              {label}
            </text>
          );
        })}
        {marker(riseBearing, 'var(--sol-nascer)')}
        {marker(setBearing, 'var(--sol-por)')}
        {sunNow && (
          <circle
            cx={sunNow[0]}
            cy={sunNow[1]}
            r={11}
            style={{fill: 'var(--sol-agora)', stroke: 'var(--sol-nascer)'}}
            strokeWidth={2}
          />
        )}
      </g>
      {arrowRel !== null && (
        <g transform={`rotate(${arrowRel} ${cx} ${cy})`}>
          <polygon
            points={
              `${cx},${cy - R + 40} ${cx - 21},${cy - 36} ${cx - 8},${cy - 36} ` +
              `${cx - 8},${cy + 28} ${cx + 8},${cy + 28} ${cx + 8},${cy - 36} ` +
              `${cx + 21},${cy - 36}`
            }
            style={{fill: arrowColor, stroke: 'var(--surface)'}}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </g>
      )}
      <circle
        cx={cx}
        cy={cy}
        r={6}
        style={{fill: 'var(--subtle)', stroke: 'var(--surface)'}}
        strokeWidth={2}
      />
      {heading !== null && (
        <polygon
          points={`${cx},6 ${cx - 9},26 ${cx + 9},26`}
          style={{fill: 'var(--accent)'}}
        />
      )}
    </svg>
  );
}
