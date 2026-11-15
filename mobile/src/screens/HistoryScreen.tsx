import {useEffect, useState, useMemo} from 'react';
import {FlatList, Text, ToastAndroid, View} from 'react-native';
import {deleteConsumoLocal, getUltimosConsumos, UltimosConsumos} from '../database/consumoRepository';
import ConsumoCustomRow from '../components/ConsumoCustomRow';
import FilterChips from '../components/FilterChips';
import ScreenHeader from '../components/ScreenHeader';
import sharedStyles from '../styles';
import {useStackNavigation} from '../navigation/StackNavigation';
import EditarConsumoModal, {ConsumoEditable} from '../components/EditarConsumoModal';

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
    const {push} = useStackNavigation();

    const consumosFiltrados = useMemo(() => {
        const desde = fechaDesde(filtro);
        if (!desde) {
            return ultimosConsumos;
        }
        return ultimosConsumos.filter(c => new Date(c.fechaConsumo) >= desde);
    }, [ultimosConsumos, filtro]);

    useEffect(() => {
        cargarUltimosConsumos();
    }, []);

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
            <FilterChips options={FILTROS} selected={filtro} onSelect={setFiltro} horizontalPadding={16} />
            <FlatList
                data={consumosFiltrados}
                keyExtractor={item => item.id.toString()}
                renderItem={({item}) => (
                    <ConsumoCustomRow
                    sabor={item.sabor ?? 'Desconocido'}
                    fecha={new Date(item.fechaConsumo).toLocaleString()}
                    imagen={item.imagen}
                    cafeinaMg={item.cafeina ?? 0}
                    azucarG={item.azucar ?? 0}
                    onPress={() => push({name: 'detalleConsumo', idConsumo: item.id, idMonster: item.idMonster})}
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
        </View>
    );
}

export default HistoryScreen;