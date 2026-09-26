import {useEffect, useState} from 'react';
import {FlatList, Text, ToastAndroid, View} from 'react-native';
import {ConsumoResponse, getConsumos} from '../services/consumoApi';
import sharedStyles from '../styles';

const styles = sharedStyles.history;

function HistoryScreen() {
    const [consumos, setConsumos] = useState<ConsumoResponse[]>([]);

    useEffect(() => {
        cargarConsumos();
    }, []);

    async function cargarConsumos() {
        try {
            const data = await getConsumos();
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
                        Monster #{item.idMonster} — {item.cantidad}x — {new Date(item.fechaConsumo).toLocaleString()}
                    </Text>
                )}
            />
        </View>
    );
}

export default HistoryScreen;