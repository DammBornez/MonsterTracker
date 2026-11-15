/**
 * Gráfico de líneas de Estadísticas con doble eje Y: cafeína (mg, eje izquierdo, verde)
 * y azúcar (g, eje derecho, magenta) por día. Dibujado a mano con react-native-svg
 * porque react-native-chart-kit no soporta dos ejes Y.
 */

import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Polyline, Stop, Text as SvgText } from 'react-native-svg';
import colors from '../colors';
import type { StatsDia } from '../database/statsRepository';
import { fechaCorta } from '../utils/estadisticas';

const ALTO = 190;
const MARGEN_IZQ = 36;   // etiquetas del eje de cafeína
const MARGEN_DER = 28;   // etiquetas del eje de azúcar
const MARGEN_SUP = 8;
const MARGEN_INF = 24;   // etiquetas de fecha
const DIVISIONES = 4;
const MAX_ETIQUETAS_X = 6;
const MAX_PUNTOS_CON_CIRCULO = 31;

/** Máximo "redondo" del eje para que las 4 divisiones queden en números limpios (200, 400…). */
function maximoEje(valor: number, porDefecto: number): number {
    if (valor <= 0) {
        return porDefecto;
    }
    const paso = valor / DIVISIONES;
    const exp = 10 ** Math.floor(Math.log10(paso));
    const multiplo = [1, 2, 2.5, 5, 10].find(m => m * exp >= paso) ?? 10;
    return multiplo * exp * DIVISIONES;
}

type Props = {
    serie: StatsDia[],
};

function EvolucionDiariaChart({ serie }: Props) {
    const [ancho, setAncho] = useState(0);

    const maxCafeina = maximoEje(Math.max(0, ...serie.map(d => d.cafeinaMg)), 400);
    const maxAzucar = maximoEje(Math.max(0, ...serie.map(d => d.azucarG)), 40);

    const anchoUtil = ancho - MARGEN_IZQ - MARGEN_DER;
    const altoUtil = ALTO - MARGEN_SUP - MARGEN_INF;
    const base = MARGEN_SUP + altoUtil;

    const x = (i: number) => MARGEN_IZQ + (serie.length <= 1 ? anchoUtil / 2 : (i * anchoUtil) / (serie.length - 1));
    const yCafeina = (v: number) => base - (v / maxCafeina) * altoUtil;
    const yAzucar = (v: number) => base - (v / maxAzucar) * altoUtil;

    const puntosCafeina = serie.map((d, i) => `${x(i)},${yCafeina(d.cafeinaMg)}`).join(' ');
    const puntosAzucar = serie.map((d, i) => `${x(i)},${yAzucar(d.azucarG)}`).join(' ');
    const areaCafeina = serie.length > 0
        ? `M${x(0)},${base} L${puntosCafeina.replace(/ /g, ' L')} L${x(serie.length - 1)},${base} Z`
        : '';

    const pasoEtiquetas = Math.max(1, Math.ceil(serie.length / MAX_ETIQUETAS_X));
    const conCirculos = serie.length <= MAX_PUNTOS_CON_CIRCULO;

    return (
        <View onLayout={e => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
                <Svg width={ancho} height={ALTO}>
                    <Defs>
                        <LinearGradient id="rellenoCafeina" x1="0" y1="0" x2="0" y2="1">
                            <Stop offset="0" stopColor={colors.primary} stopOpacity={0.25} />
                            <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
                        </LinearGradient>
                    </Defs>

                    {/* Rejilla horizontal + etiquetas de los dos ejes */}
                    {Array.from({ length: DIVISIONES + 1 }, (_, k) => {
                        const y = base - (k * altoUtil) / DIVISIONES;
                        return (
                            <G key={`eje-${k}`}>
                                <Line x1={MARGEN_IZQ} x2={ancho - MARGEN_DER} y1={y} y2={y} stroke={colors.border} strokeWidth={0.5} />
                                <SvgText x={MARGEN_IZQ - 6} y={y + 4} fontSize={10} fill={colors.primary} textAnchor="end">
                                    {Math.round((maxCafeina * k) / DIVISIONES)}
                                </SvgText>
                                <SvgText x={ancho - MARGEN_DER + 6} y={y + 4} fontSize={10} fill={colors.secondary} textAnchor="start">
                                    {Math.round((maxAzucar * k) / DIVISIONES)}
                                </SvgText>
                            </G>
                        );
                    })}

                    {/* Etiquetas de fecha */}
                    {serie.map((d, i) => (i % pasoEtiquetas === 0 ? (
                        <SvgText key={`x-${d.dia}`} x={x(i)} y={ALTO - 6} fontSize={10} fill={colors.textMuted} textAnchor="middle">
                            {fechaCorta(d.dia)}
                        </SvgText>
                    ) : null))}

                    {/* Series */}
                    {areaCafeina !== '' && <Path d={areaCafeina} fill="url(#rellenoCafeina)" />}
                    <Polyline points={puntosCafeina} fill="none" stroke={colors.primary} strokeWidth={2} strokeLinejoin="round" />
                    <Polyline points={puntosAzucar} fill="none" stroke={colors.secondary} strokeWidth={2} strokeLinejoin="round" />
                    {conCirculos && serie.map((d, i) => (
                        <Circle key={`c-${d.dia}`} cx={x(i)} cy={yCafeina(d.cafeinaMg)} r={3} fill={colors.primary} />
                    ))}
                    {conCirculos && serie.map((d, i) => (
                        <Circle key={`a-${d.dia}`} cx={x(i)} cy={yAzucar(d.azucarG)} r={3} fill={colors.secondary} />
                    ))}
                </Svg>
            )}
        </View>
    );
}

export default EvolucionDiariaChart;
