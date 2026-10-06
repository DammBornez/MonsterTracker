import {useEffect, useState, useMemo} from 'react';
import {FlatList, Text, ToastAndroid, View} from 'react-native';
import {getConsumosLocal, ConsumoConSabor, getUltimosConsumos, UltimosConsumos} from '../database/consumoRepository';
import ConsumoCustomRow from '../components/ConsumoCustomRow';
import sharedStyles from '../styles';

const styles = sharedStyles.history;

function HistoryScreen() {
    const [consumos, setConsumos] = useState<ConsumoConSabor[]>([]);
    const [ultimosConsumos, setUltimosConsumos] = useState<UltimosConsumos[]>([]);

    useEffect(() => {
        cargarConsumos();
        cargarUltimosConsumos();
    }, []);

    async function cargarConsumos() {
        try {
            const data = await getConsumosLocal();
            setConsumos(data);
        } catch {
            ToastAndroid.show('Error al cargar el historial', ToastAndroid.LONG);
        }
    }

    async function cargarUltimosConsumos() {
        try{
            const ultimosConsumos = await getUltimosConsumos(9999);
            setUltimosConsumos(ultimosConsumos);
        } catch {
            ToastAndroid.show('Error al cargar los últimos consumos', ToastAndroid.LONG);
        }
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={ultimosConsumos}
                keyExtractor={item => item.id.toString()}
                renderItem={({item}) => (
                    <ConsumoCustomRow
                    sabor={item.sabor ?? 'Desconocido'}
                    fecha={new Date(item.fechaConsumo).toLocaleString()}
                    imagen={item.imagen}
                    cafeinaMg={item.cafeina ?? 0}
                    azucarG={item.azucar ?? 0}
                    />
                )}
            />
        </View>
    );
}

export default HistoryScreen;