// Carrusel de cuentas y tarjetas (nativo).
// Deslizas tus cuentas de lado; el saldo de cada una cambia con animación y
// abajo se ve su información y sus movimientos. Al final: "Agregar cuenta".
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, PanResponder, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Barra, CHEV, Circulo, Ico, Monto, PLUS, Tarjeta, Tile, Toque, alfa, css, mezcla, rgba, tema } from './inicio';

/* ---------- Tarjeta "de plástico" (también la usa el formulario de cuenta) ---------- */
export function claro(c) {
  const v = rgba(c) || [0, 0, 0, 1];
  return (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) / 255 > 0.62;
}
export function RedLogo({ red, tinta, z = 1 }) {
  if (!red || red === 'Otra') return null;
  if (red === 'Mastercard') {
    return (
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: 26 * z, height: 26 * z, borderRadius: 13 * z, backgroundColor: '#EB001B' }} />
        <View style={{ width: 26 * z, height: 26 * z, borderRadius: 13 * z, backgroundColor: 'rgba(247,158,27,0.92)', marginLeft: -10 * z }} />
      </View>
    );
  }
  const t = red === 'Visa' ? 'VISA' : red === 'Amex' ? 'AMEX' : red;
  return (
    <Text style={{ color: tinta, fontSize: (red === 'Visa' ? 22 : 15) * z, fontWeight: '900', fontStyle: red === 'Visa' ? 'italic' : 'normal', letterSpacing: red === 'Visa' ? 0.5 : 0 }}>
      {t}
    </Text>
  );
}
export function colorCuenta(it) {
  if (!it) return '#4A63E7';
  if (CON_PORTADAS && it.portada && it.portadaC) return it.portadaC;
  if (it.tipo === 'credito' && it.color) return it.color;
  if (it.tipo === 'efectivo') return '#C9A227';
  return (it.tile && css(it.tile.bg, null)) || it.color || '#4A63E7';
}
// Portadas (fotos de las tarjetas): desactivadas el 2 dic 2026 porque se perdían.
// Para volver a activarlas: true aquí y PORTADAS_ON en la web (pubsrc/port.js).
export const CON_PORTADAS = false;

// Portada elegida por el usuario: llena la tarjeta (girada 90° si la tarjeta está de pie)
export function Portada({ w, h, src, vertical }) {
  const r = Math.round(Math.min(w, h) * 0.11);
  return (
    <View style={{ width: w, height: h, borderRadius: r, overflow: 'hidden', backgroundColor: '#111' }}>
      {vertical ? (
        <Image source={{ uri: src }} resizeMode="cover" style={{ position: 'absolute', width: h, height: w, left: (w - h) / 2, top: (h - w) / 2, transform: [{ rotate: '90deg' }] }} />
      ) : (
        <Image source={{ uri: src }} resizeMode="cover" style={StyleSheet.absoluteFill} />
      )}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: r, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)' }]} />
    </View>
  );
}
export function Plastico({ w, h, color, tile, titulo, sub, red, tipoN, abajo, vertical, chip = true, portada }) {
  if (CON_PORTADAS && portada) return <Portada w={w} h={h} src={portada} vertical={vertical} />;
  const base = css(color, '#4A63E7');
  const tinta = claro(base) ? '#1C1C1E' : '#FFFFFF';
  const suave = claro(base) ? 'rgba(28,28,30,0.62)' : 'rgba(255,255,255,0.78)';
  return (
    <LinearGradient
      colors={[mezcla(base, '#FFFFFF', 0.88), base, mezcla(base, '#000000', 0.62)]}
      locations={[0, 0.45, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: w, height: h, borderRadius: Math.round(Math.min(w, h) * 0.11), padding: Math.round(Math.min(w, h) * 0.085), justifyContent: 'space-between', overflow: 'hidden' }}
    >
      {/* brillo diagonal */}
      <View style={[st.brillo, { width: w * 1.4, height: h * 0.55, top: vertical ? h * 0.18 : -h * 0.2, left: -w * 0.2 }]} />
      <View style={[st.fila, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
        <View style={[st.fila, { gap: 10, flex: 1, minWidth: 0 }]}>
          {tile ? <Tile tile={tile} z={34} C={tema()} /> : null}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ color: tinta, fontSize: 16, fontWeight: '700' }} numberOfLines={1}>
              {titulo}
            </Text>
            {sub ? (
              <Text style={{ color: suave, fontSize: 12, marginTop: 1 }} numberOfLines={1}>
                {sub}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
      {vertical ? (
        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: alfa(tinta, 0.16), fontSize: w * 0.34, fontWeight: '900', letterSpacing: -2 }}>Lu</Text>
        </View>
      ) : chip ? (
        <View style={[st.chipT, { borderColor: alfa(tinta, 0.25), backgroundColor: alfa('#FFFFFF', claro(base) ? 0.35 : 0.22) }]} />
      ) : null}
      <View>
        {abajo ? (
          <Text style={{ color: tinta, fontSize: 18, fontWeight: '700', marginBottom: 8, fontVariant: ['tabular-nums'] }} numberOfLines={1} adjustsFontSizeToFit>
            {abajo}
          </Text>
        ) : null}
        {vertical ? (
          <View style={[st.fila, { justifyContent: 'space-between' }]}>
            {red ? <RedLogo red={red} tinta={tinta} /> : <View />}
            <Text style={{ color: suave, fontSize: 13, fontWeight: '600' }}>{tipoN}</Text>
          </View>
        ) : (
          <View style={[st.fila, { justifyContent: 'space-between' }]}>
            <Text style={{ color: suave, fontSize: 13, fontWeight: '600' }}>{tipoN}</Text>
            <RedLogo red={red} tinta={tinta} />
          </View>
        )}
      </View>
    </LinearGradient>
  );
}

/* ---------- Pantalla ---------- */
export default function Cuentas({ data, portadas, visible, onClose, onAdd, onEdit, onVer, onDet }) {
  const ins = useSafeAreaInsets();
  const { width: W, height: HP } = useWindowDimensions();
  const D = data || {};
  const T = D.T || {};
  const C = tema(D.th);
  const items = useMemo(
    () =>
      (D.items || []).map((x) => {
        // Portadas desactivadas (2 dic 2026): las tarjetas se ven con su diseño normal
        if (!CON_PORTADAS) return x.portada ? { ...x, portada: '', portadaC: '' } : x;
        const g = portadas && portadas[x.n];
        return g && !x.portada ? { ...x, portada: g.img, portadaC: x.portadaC || g.c } : x;
      }),
    [D.items, portadas]
  );
  const CH = Math.min(Math.round(HP * 0.46), 430);
  const CW = Math.round(CH / 1.586);
  // Paso entre páginas: en reposo solo se ve el borde de las vecinas (como en el video de referencia)
  const P = Math.round(W / 2 + CW * 0.42 - 10);
  const pags = useMemo(() => [...items, { add: 1 }], [items]);
  const pos = useRef(new Animated.Value(0)).current; // 0 = primera tarjeta, 1 = segunda…
  const posV = useRef(0);
  const arrastre = useRef(0); // momento del último deslizamiento (para no confundirlo con un toque)
  const [idx, setIdx] = useState(0);
  const idxRef = useRef(0);
  const abre = useRef(new Animated.Value(0)).current;
  const nRef = useRef(pags.length);
  nRef.current = pags.length;
  // El saldo cambia mientras deslizas (no al soltar)
  useEffect(() => {
    const id = pos.addListener(({ value }) => {
      posV.current = value;
      const i = Math.max(0, Math.min(nRef.current - 1, Math.round(value)));
      if (i !== idxRef.current) {
        idxRef.current = i;
        setIdx(i);
      }
    });
    return () => pos.removeListener(id);
  }, []);
  const ir = (i, rapido) => {
    const k = Math.max(0, Math.min(nRef.current - 1, i));
    Animated.spring(pos, { toValue: k, useNativeDriver: true, speed: rapido ? 20 : 13, bounciness: 6 }).start();
  };
  // Deslizar con el dedo: el mazo sigue al dedo y al soltar se acomoda en la tarjeta más cercana
  const pan = useMemo(() => {
    let inicio = 0;
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        arrastre.current = Date.now();
        pos.stopAnimation((v) => {
          inicio = v;
          posV.current = v;
        });
      },
      onPanResponderMove: (_, g) => {
        let v = inicio - g.dx / P;
        const max = nRef.current - 1;
        if (v < 0) v = v * 0.3; // resistencia en los bordes
        if (v > max) v = max + (v - max) * 0.3;
        pos.setValue(v);
      },
      onPanResponderRelease: (_, g) => {
        arrastre.current = Date.now();
        // Cuánto arrastraste (en tarjetas) + un empujón según la velocidad
        const vx = Number.isFinite(g.vx) ? Math.max(-2, Math.min(2, g.vx)) : 0;
        const avance = Math.abs(posV.current - inicio) > 0.01 ? posV.current - inicio : -g.dx / P;
        let k = Math.round(inicio + avance - vx * 0.25);
        if (k === Math.round(inicio) && Math.abs(avance) > 0.18) k = Math.round(inicio) + (avance > 0 ? 1 : -1);
        ir(k);
      },
      onPanResponderTerminate: () => ir(Math.round(posV.current)),
    });
  }, [CW, P]);
  // Al abrir (como el video): la tarjeta sale pequeña y acostada desde el Inicio,
  // se endereza mientras crece con un rebote; lo demás aparece suave y las vecinas al final.
  const [vez, setVez] = useState(0);
  const fondo = useRef(new Animated.Value(0)).current;
  const vecinas = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    setVez((v) => v + 1);
    abre.setValue(0);
    fondo.setValue(0);
    vecinas.setValue(0);
    Animated.parallel([
      Animated.timing(fondo, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(abre, { toValue: 1, useNativeDriver: true, stiffness: 170, damping: 16, mass: 1 }),
      Animated.timing(vecinas, { toValue: 1, duration: 420, delay: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [visible]);

  // Cerrar con la misma suavidad con la que abre
  const cerrar = () => Animated.timing(fondo, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => onClose && onClose());

  // Ir a la cuenta pedida (al abrir o después de agregar una)
  useEffect(() => {
    if (!visible || !data) return;
    const i = Math.max(0, Math.min(data.at || 0, pags.length - 1));
    pos.setValue(i);
    posV.current = i;
    idxRef.current = Math.round(i);
    setIdx(Math.round(i));
  }, [visible, data && data.at, data && data.items && data.items.length]);

  const it = items[idx];
  const color = it ? colorCuenta(it) : C.ac;
  const credito = it && it.tipo === 'credito';

  const pagina = (item, i) => {
    // Cilindro 3D: al deslizar, la tarjeta que sale gira y la que entra llega girada al revés
    const r = [i - 2, i - 1, i, i + 1, i + 2];
    const mx = pos.interpolate({ inputRange: r, outputRange: [P * 2, P, 0, -P, -P * 2], extrapolate: 'extend' });
    const giro = pos.interpolate({ inputRange: r, outputRange: ['42deg', '30deg', '0deg', '-30deg', '-42deg'], extrapolate: 'clamp' });
    const esc = pos.interpolate({ inputRange: r, outputRange: [0.86, 0.93, 1, 0.93, 0.86], extrapolate: 'clamp' });
    const sombra = pos.interpolate({ inputRange: r, outputRange: [0.4, 0.25, 0, 0.25, 0.4], extrapolate: 'clamp' });
    // Para la entrada se usa la tarjeta con la que se abrió (fija), no la actual:
    // si cambiara a mitad de la animación, ésta se cortaría.
    const d = i - Math.round((data && data.at) || 0);
    const ad = Math.abs(d);
    // Entrada: la tarjeta del centro llega volando inclinada desde abajo; las vecinas aparecen después
    // La del centro: empieza a la izquierda y un poco arriba, pequeña y casi acostada (-70°)
    const subeY = ad === 0 ? abre.interpolate({ inputRange: [0, 1], outputRange: [-CH * 0.1, 0] }) : 0;
    const entraX = ad === 0 ? abre.interpolate({ inputRange: [0, 1], outputRange: [-W * 0.16, 0] }) : vecinas.interpolate({ inputRange: [0, 1], outputRange: [d * W * 0.35, 0] });
    const ladea = ad === 0 ? abre.interpolate({ inputRange: [0, 1], outputRange: ['-72deg', '0deg'] }) : '0deg';
    const crece = ad === 0 ? abre.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) : 1;
    const aparece = ad === 0 ? fondo.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }) : vecinas;
    return (
      <Animated.View
        key={item.add ? 'add' : String(item.i != null ? item.i : i)}
        style={[
          st.carta,
          { width: CW, height: CH, left: (W - CW) / 2, zIndex: 100 - ad, elevation: 100 - ad, opacity: aparece },
          {
            transform: [{ translateX: entraX }, { translateY: subeY }, { rotate: ladea }, { scale: crece }, { perspective: 900 }, { translateX: mx }, { rotateY: giro }, { scale: esc }],
          },
        ]}
      >
        {item.add ? (
          <Toque onPress={() => Date.now() - arrastre.current > 400 && onAdd()} label={T.add}>
            <View style={[st.nueva, { width: CW, height: CH, borderColor: alfa(C.ink, 0.22), backgroundColor: C.sf }]}>
              <View style={[st.mas, { backgroundColor: C.ink }]}>
                <Ico xml={PLUS} size={26} color={C.bg} />
              </View>
              <Text style={{ color: C.ink, fontSize: 17, fontWeight: '700', marginTop: 14 }}>{T.add}</Text>
              <Text style={{ color: C.mut, fontSize: 13, marginTop: 4, textAlign: 'center', paddingHorizontal: 18 }}>{T.addS}</Text>
            </View>
          </Toque>
        ) : (
          <Toque onPress={() => Date.now() - arrastre.current > 400 && i !== idxRef.current && ir(i, true)} label={item.n}>
            <View>
            <Plastico
              w={CW}
              h={CH}
              vertical
              color={colorCuenta(item)}
              tile={item.tile}
              titulo={item.apodo || item.n}
              sub={item.banco && item.banco !== (item.apodo || item.n) ? item.banco : ''}
              red={item.red}
              tipoN={item.tipoN}
              portada={item.portada}
            />
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: Math.round(CW * 0.11), backgroundColor: '#000', opacity: sombra }]} />
            </View>
          </Toque>
        )}
      </Animated.View>
    );
  };

  // Las tarjetas NO se vuelven a dibujar mientras deslizas (solo se mueven con la animación);
  // redibujarlas a mitad del gesto hacía que en el iPhone la anterior apareciera encima un instante.
  const tarjetas = useMemo(() => pags.map((p, i) => pagina(p, i)), [pags, CW, CH, P, W, HP, data && data.at, C.dark, C.ink, C.sf, T.add, T.addS]);

  return (
    <Modal visible={visible} animationType="none" transparent statusBarTranslucent onRequestClose={cerrar}>
      <Animated.View style={{ flex: 1, backgroundColor: C.bg, opacity: fondo }}>
        <LinearGradient
          colors={[alfa(color, C.dark ? 0.55 : 0.35), alfa(color, C.dark ? 0.22 : 0.14), alfa(color, 0)]}
          locations={[0, 0.55, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[st.fondo, { height: CH + ins.top + 230 }]}
        />
        <ScrollView contentContainerStyle={{ paddingTop: ins.top + 6, paddingBottom: ins.bottom + 30 }} showsVerticalScrollIndicator={false}>
          {/* Encabezado */}
          <View style={[st.fila, { justifyContent: 'space-between', paddingHorizontal: 16 }]}>
            <Toque onPress={cerrar} label="Atrás" hitSlop={10}>
              <View style={[st.circ, { backgroundColor: alfa(C.sf, 0.85) }]}>
                <View style={{ transform: [{ rotate: '180deg' }] }}>
                  <Ico xml={CHEV} size={18} color={C.ink} />
                </View>
              </View>
            </Toque>
            <Text style={{ color: C.ink, fontSize: 17, fontWeight: '700' }}>{T.tit}</Text>
            <Toque onPress={onAdd} label={T.add} hitSlop={10}>
              <View style={[st.circ, { backgroundColor: C.ac }]}>
                <Ico xml={PLUS} size={20} color="#FFFFFF" />
              </View>
            </Toque>
          </View>

          {/* Carrusel */}
          <View style={{ height: CH + 44, marginTop: 10 }} {...pan.panHandlers}>
            <View style={{ position: 'absolute', left: 0, right: 0, top: 22, height: CH }}>{tarjetas}</View>
          </View>

          {/* Puntos */}
          <View style={[st.fila, { justifyContent: 'center', gap: 6 }]}>
            {pags.map((p, i) => (
              <Toque key={i} onPress={() => ir(i, true)} hitSlop={6}>
                <View style={{ width: i === idx ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === idx ? C.ink : alfa(C.ink, 0.22) }} />
              </Toque>
            ))}
          </View>

          {it ? (
            <View style={{ paddingHorizontal: 16 }}>
              {/* Saldo */}
              <View style={{ alignItems: 'center', marginTop: 18 }}>
                <Text style={{ color: C.mut, fontSize: 14 }}>{credito ? T.usado : T.saldo}</Text>
                <Monto
                  key={'m' + vez}
                  desde0={idx === ((data && data.at) || 0) ? 'cu' + vez : undefined}
                  dur={1100}
                  v={credito ? it.usado : it.saldo}
                  style={{ color: !credito && it.neg ? C.neg : C.ink, fontSize: 40, fontWeight: '700', letterSpacing: -0.8, marginTop: 2, fontVariant: ['tabular-nums'] }}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                />
                {credito ? (
                  <View style={{ alignSelf: 'stretch', marginTop: 6 }}>
                    <Barra bar={{ w: it.pct, c: it.pct >= 90 ? C.neg : color }} C={C} alto={8} />
                    <Text style={{ color: C.mut, fontSize: 13, marginTop: 6, textAlign: 'center' }}>
                      {T.disp} {it.disp} · {T.cupo} {it.cupo}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Entró / Salió */}
              <View style={[st.fila, { gap: 10, marginTop: 18 }]}>
                {[
                  [T.entra, it.entra, C.pos],
                  [T.sale, it.sale, C.ink],
                ].map(([k, v, c]) => (
                  <Tarjeta key={k} C={C} style={{ flex: 1 }}>
                    <Text style={{ color: C.mut, fontSize: 13 }}>
                      {k} · {it.mes ? it.mes.charAt(0).toUpperCase() + it.mes.slice(1) : ''}
                    </Text>
                    <Text style={{ color: c, fontSize: 20, fontWeight: '700', marginTop: 4, fontVariant: ['tabular-nums'] }} numberOfLines={1} adjustsFontSizeToFit>
                      {v}
                    </Text>
                  </Tarjeta>
                ))}
              </View>

              {/* Información */}
              <Text style={[st.tit, { color: C.ink }]}>{T.info}</Text>
              <Tarjeta C={C} style={{ paddingVertical: 4 }}>
                {[
                  [T.tipo, it.tipoN],
                  it.banco ? [T.banco, it.banco] : null,
                  credito && it.corte ? [T.corte, String(it.corte)] : null,
                  credito && it.pago ? [T.pago, String(it.pago)] : null,
                  it.pri ? [T.pri, '★'] : null,
                ]
                  .filter(Boolean)
                  .map(([k, v], i, arr) => (
                    <View key={k} style={[st.fila, st.info, i < arr.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.ln }]}>
                      <Text style={{ color: C.mut, fontSize: 15, flex: 1 }}>{k}</Text>
                      <Text style={{ color: C.ink, fontSize: 15, fontWeight: '600' }}>{v}</Text>
                    </View>
                  ))}
              </Tarjeta>

              {/* Botones */}
              <View style={[st.fila, { gap: 10, marginTop: 12 }]}>
                <Toque onPress={() => onVer && onVer(it.n)} style={[st.btn, { backgroundColor: C.sf }]}>
                  <Text style={{ color: C.ac, fontSize: 15, fontWeight: '600' }}>{T.ver}</Text>
                </Toque>
                <Toque onPress={() => onEdit && onEdit(it.i)} style={[st.btn, { backgroundColor: C.sf }]}>
                  <Text style={{ color: C.ac, fontSize: 15, fontWeight: '600' }}>{T.editar}</Text>
                </Toque>
              </View>

              {/* Movimientos */}
              <Text style={[st.tit, { color: C.ink }]}>{T.movs}</Text>
              {it.movs && it.movs.length ? (
                <Tarjeta C={C} style={{ paddingVertical: 2 }}>
                  {it.movs.map((mv, i) => (
                    <Toque key={mv.id} onPress={() => onDet && onDet(mv.id)} label={mv.t}>
                      <View style={[st.fila, st.mov, i < it.movs.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.ln }]}>
                        <Circulo ico={mv.ico} z={38} C={C} />
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={{ color: C.ink, fontSize: 15, fontWeight: '600' }} numberOfLines={1}>
                            {mv.t}
                          </Text>
                          <Text style={{ color: C.mut, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                            {mv.s}
                          </Text>
                        </View>
                        <Text style={{ color: mv.tone === 'pos' ? C.pos : C.ink, fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{mv.a}</Text>
                      </View>
                    </Toque>
                  ))}
                </Tarjeta>
              ) : (
                <Text style={{ color: C.mut, fontSize: 14 }}>{T.sin}</Text>
              )}
            </View>
          ) : (
            <View style={{ paddingHorizontal: 24, alignItems: 'center', marginTop: 18 }}>
              <Text style={{ color: C.ink, fontSize: 30, fontWeight: '700', letterSpacing: -0.6 }}>{T.nueva || T.add}</Text>
              <Text style={{ color: C.mut, fontSize: 14, textAlign: 'center', marginTop: 6, marginBottom: 18, lineHeight: 20 }}>{T.addS}</Text>
              <Toque onPress={onAdd} style={[st.grande, { backgroundColor: C.ac }]}>
                <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '700' }}>{T.add}</Text>
              </Toque>
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const st = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center' },
  fondo: { position: 'absolute', left: 0, right: 0, top: 0 },
  carta: { position: 'absolute', top: 0 },
  circ: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  nueva: { borderRadius: 30, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  mas: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  brillo: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.08)', transform: [{ rotate: '-24deg' }] },
  chipT: { width: 40, height: 30, borderRadius: 7, borderWidth: 1 },
  tit: { fontSize: 20, fontWeight: '700', marginTop: 24, marginBottom: 8, letterSpacing: -0.4 },
  info: { paddingVertical: 13 },
  mov: { gap: 12, paddingVertical: 11 },
  btn: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 16 },
  grande: { alignSelf: 'stretch', alignItems: 'center', paddingVertical: 16, borderRadius: 18 },
});
