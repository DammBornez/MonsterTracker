import {useEffect, useState} from 'react';
import {FlatList, Text, ToastAndroid, View} from 'react-native';
import {getConsumosLocal, ConsumoConSabor} from '../database/consumoRepository';
import sharedStyles from '../styles';

const styles = sharedStyles.history;

function HistoryScreen() {
    const [consumos, setConsumos] = useState<ConsumoConSabor[]>([]);

    useEffect(() => {
        cargarConsumos();
    }, []);

    async function cargarConsumos() {
        try {
            const data = await getConsumosLocal();
            setConsumos(data);
        } catch {
            ToastAndroid.show('Error al cargar el historial', ToastAndroid.LONG);
        }
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={consumos}
                keyExtractor={item => item.id.toString()}
                renderItem={({item}) => (
                    <Text style={styles.item}>
                        {item.sabor ?? 'Sabor desconocido'} (#{item.idMonster}) — x{item.cantidad} — {new Date(item.fechaConsumo).toLocaleString()}
                    </Text>
                )}
            />
        </View>
    );
}

export default HistoryScreen;