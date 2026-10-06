import {useEffect, useMemo, useState} from 'react';
import {FlatList, Text, ToastAndroid, View} from 'react-native';
import sharedStyles from '../styles';
import ProgressBar from '../components/ProgressBar';
import colors from '../colors';
import type {CatalogoResponse} from '../services/catalogApi';
import { getAllCatalogoLocal, getUnlockedDrinks } from '../database/catalogRepository';
import type {GlosarioItem} from '../database/catalogRepository';
import GlosarioCustomGridItem from '../components/GlosarioCustomGridItem';
import imagenesMonster from '../assets/imagenesMonster';


const styles = sharedStyles.glossary;

function GlossaryScreen() {
    const [catalogo, setCatalogo] = useState<CatalogoResponse[]>([]);
    const [unlocked, setUnlocked] = useState<{id: number}[]>([]);

    const unlockedIds = useMemo(() => new Set(unlocked.map(u => u.id)), [unlocked]);
    const items: GlosarioItem[] = useMemo(
    () => catalogo.map(c => {
        const sabor = c.sabor ?? c.nombre;
        return {
            id: c.id,
            sabor,
            imagen: imagenesMonster[sabor] ?? null,
            blocked: !unlockedIds.has(c.id),
        };
    }),
    [catalogo, unlockedIds],
);

    useEffect(() => {
        fetchCatalogo();
        fetchUnlocked();
    }, []);

    async function fetchCatalogo() {
        try{
            const data = await getAllCatalogoLocal();
            setCatalogo(data);
        }
        catch {
            ToastAndroid.show('Error al cargar el catálogo', ToastAndroid.LONG);
        }
    }

    async function fetchUnlocked() {
        try{
            const data = await getUnlockedDrinks();
            setUnlocked(data);
        }
        catch {
            ToastAndroid.show('Error al cargar los elementos desbloqueados', ToastAndroid.LONG);
        }
    }

    return (
        <View style={{flex: 1, backgroundColor: colors.background}}>
            <FlatList
                data={items}
                keyExtractor={item => String(item.id)}
                numColumns={3}
                columnWrapperStyle={styles.gridRow}
                contentContainerStyle={styles.gridContent}
                renderItem={({item}) => (
                    <GlosarioCustomGridItem
                        sabor={item.sabor}
                        imagen={item.imagen}
                        blocked={item.blocked}
                    />
                )}
            />
        </View>
    )
}

export default GlossaryScreen;