/**
 * Gráfico circular tipo "donut" con el logo de Monster en el centro (Estadísticas →
 * Distribución por sabores). Cada segmento es un arco de círculo hecho con strokeDasharray.
 */

import { Image, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import sharedStyles from '../styles';
import colors from '../colors';

const styles = sharedStyles.stats;

const TAMANO = 140;
const GROSOR = 20;
const HUECO_ENTRE_SEGMENTOS = 2; // px de separación entre segmentos

type Props = {
    /** Porcentajes (0-100) de cada segmento, en orden. */
    valores: number[],
    colores: string[],
};

function DonutChart({ valores, colores }: Props) {
    const radio = (TAMANO - GROSOR) / 2;
    const centro = TAMANO / 2;
    const circunferencia = 2 * Math.PI * radio;
    const conHuecos = valores.length > 1;

    let acumulado = 0;
    return (
        <View style={[styles.donut, { width: TAMANO, height: TAMANO }]}>
            <Svg width={TAMANO} height={TAMANO}>
                {/* Anillo de fondo (se ve si no hay datos) */}
                <Circle cx={centro} cy={centro} r={radio} stroke={colors.border} strokeWidth={GROSOR} fill="none" />
                {valores.map((valor, i) => {
                    const largo = (valor / 100) * circunferencia;
                    const visible = Math.max(0, largo - (conHuecos ? HUECO_ENTRE_SEGMENTOS : 0));
                    const desplazamiento = -acumulado;
                    acumulado += largo;
                    return (
                        <Circle
                            key={i}
                            cx={centro}
                            cy={centro}
                            r={radio}
                            stroke={colores[i % colores.length]}
                            strokeWidth={GROSOR}
                            fill="none"
                            strokeDasharray={`${visible} ${circunferencia - visible}`}
                            strokeDashoffset={desplazamiento}
                            // Empezar arriba (a las 12) en vez de a las 3
                            transform={`rotate(-90 ${centro} ${centro})`}
                        />
                    );
                })}
            </Svg>
            <Image source={require('../assets/images/monster-claws.png')} style={styles.donutLogo} resizeMode="contain" />
        </View>
    );
}

export default DonutChart;
