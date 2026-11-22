import {useEffect, useState, useMemo} from 'react';
import {FlatList, Text, ToastAndroid, View} from 'react-native';
import {deleteConsumoLocal, getUltimosConsumos, UltimosConsumos} from '../database/consumoRepository';
import ConsumoCustomRow from '../components/ConsumoCustomRow';
import FilterChips from '../components/FilterChips';
import ScreenHeader from '../components/ScreenHeader';
import sharedStyles from '../styles';
import {useStackNavigation} from '../navigation/StackNavigation';
import EditarConsumoModal, {ConsumoEditable} from '../components/EditarConsumoModal';
import RangoFechasModal, {RangoFechas, textoRango} from '../components/RangoFechasModal';

const styles = sharedStyles.history;

const FILTRO_TODOS = 'Todos';
const FILTRO_SEMANA = 'Última semana';
const FILTRO_MES = 'Último mes';
const FILTROS = [FILTRO_TODOS, FILTRO_SEMANA, FILTRO_MES];

/** Fecha mínima (inclusive) de cada filtro, o null si no limita. */
function fechaDesde(filtro: string): Date | null {
    const desde = new Date();
    if (filtro === FILTRO_SEMANA) {
        desde.setDate(desde.getDate() - 7);
        return desde;
    }
    if (filtro === FILTRO_MES) {
        desde.setMonth(desde.getMonth() - 1);
        return desde;
    }
    return null;
}

function HistoryScreen() {
    const [ultimosConsumos, setUltimosConsumos] = useState<UltimosConsumos[]>([]);
    const [filtro, setFiltro] = useState<string>(FILTRO_TODOS);
    const [consumoEditando, setConsumoEditando] = useState<ConsumoEditable | null>(null);
    const [rangoFechas, setRangoFechas] = useState<RangoFechas | null>(null); // franja del calendario (tiene prioridad sobre los chips)
    const [calendarioVisible, setCalendarioVisible] = useState(false);
    const {push, datosVersion} = useStackNavigation();

    const consumosFiltrados = useMemo(() => {
        if (rangoFechas) {
            const hastaExclusivo = new Date(rangoFechas.hasta);
            hastaExclusivo.setDate(hastaExclusivo.getDate() + 1); // incluye el último día entero
            return ultimosConsumos.filter(c => {
                const fecha = new Date(c.fechaConsumo);
                return fecha >= rangoFechas.desde && fecha < hastaExclusivo;
            });
        }
        const desde = fechaDesde(filtro);
        if (!desde) {
            return ultimosConsumos;
        }
        return ultimosConsumos.filter(c => new Date(c.fechaConsumo) >= desde);
    }, [ultimosConsumos, filtro, rangoFechas]);

    function elegirFiltro(opcion: string) {
        setRangoFechas(null);
        setFiltro(opcion);
    }

    // datosVersion cambia al editar/borrar un consumo desde su vista de detalle
    useEffect(() => {
        cargarUltimosConsumos();
    }, [datosVersion]);

    async function cargarUltimosConsumos() {
        try{
            const ultimosConsumos = await getUltimosConsumos(9999);
            setUltimosConsumos(ultimosConsumos);
        } catch {
            ToastAndroid.show('Error al cargar los últimos consumos', ToastAndroid.LONG);
        }
    }

    async function eliminarConsumo(idConsumo: number) {
        try {
            await deleteConsumoLocal(idConsumo);
            await cargarUltimosConsumos();
        } catch {
            ToastAndroid.show('Error al eliminar la entrada', ToastAndroid.LONG);
        }
    }

    return (
        <View style={styles.container}>
            <ScreenHeader title="Historial" subtitle="Cada lata que te has tomado, en orden" />
            <FilterChips
                options={FILTROS}
                selected={rangoFechas ? '' : filtro}
                onSelect={elegirFiltro}
                horizontalPadding={16}
                onPressCalendario={() => setCalendarioVisible(true)}
                calendarioActivo={rangoFechas !== null}
                textoCalendario={rangoFechas ? textoRango(rangoFechas) : undefined}
            />
            <FlatList
                data={consumosFiltrados}
                keyExtractor={item => item.id.toString()}
                removeClippedSubviews={false} // ver nota en GlossaryScreen.tsx (cierre en release con Fabric)
                renderItem={({item}) => (
                    <ConsumoCustomRow
                    sabor={item.sabor ?? 'Desconocido'}
                    fecha={new Date(item.fechaConsumo).toLocaleString()}
                    imagen={item.imagen}
                    cafeinaMg={item.cafeina ?? 0}
                    azucarG={item.azucar ?? 0}
                    onPress={() => push({name: 'detalleConsumo', idConsumo: item.id})}
                    onEdit={() => setConsumoEditando(item)}
                    onDelete={() => eliminarConsumo(item.id)}
                    />
                )}
            />
            <EditarConsumoModal
                consumo={consumoEditando}
                onClose={() => setConsumoEditando(null)}
                onGuardado={() => { setConsumoEditando(null); cargarUltimosConsumos(); }}
            />
            <RangoFechasModal
                visible={calendarioVisible}
                rango={rangoFechas}
                onClose={() => setCalendarioVisible(false)}
                onAplicar={r => { setRangoFechas(r); setCalendarioVisible(false); }}
                onQuitar={() => { setRangoFechas(null); setCalendarioVisible(false); }}
            />
        </View>
    );
}

export default HistoryScreen;