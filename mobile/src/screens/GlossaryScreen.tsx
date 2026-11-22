import {useEffect, useMemo, useState} from 'react';
import {FlatList, Image, Text, ToastAndroid, View} from 'react-native';
import FilterChips from '../components/FilterChips';
import ScreenHeader from '../components/ScreenHeader';
import sharedStyles from '../styles';
import ProgressBar from '../components/ProgressBar';
import colors from '../colors';
import type {CatalogoResponse} from '../services/catalogApi';
import { getAllCatalogoLocal, getUnlockedDrinks } from '../database/catalogRepository';
import type {GlosarioItem} from '../database/catalogRepository';
import GlosarioCustomGridItem from '../components/GlosarioCustomGridItem';
import imagenesMonster from '../assets/imagenesMonster';
import { useStackNavigation } from '../navigation/StackNavigation';


const styles = sharedStyles.glossary;

const FILTRO_TODOS = 'Todos';
const FILTROS = [FILTRO_TODOS, 'Monster Energy', 'Monster Ultra', 'Juiced Monster', 'Rehab Monster'];

function GlossaryScreen() {
    const [catalogo, setCatalogo] = useState<CatalogoResponse[]>([]);
    const [unlocked, setUnlocked] = useState<{id: number}[]>([]);
    const { push } = useStackNavigation();

    const unlockedIds = useMemo(() => new Set(unlocked.map(u => u.id)), [unlocked]);
    const items: GlosarioItem[] = useMemo(
    () => catalogo.map(c => {
        const sabor = c.sabor ?? c.nombre;
        return {
            id: c.id,
            sabor,
            categoria: c.categoria,
            imagen: imagenesMonster[sabor] ?? null,
            blocked: !unlockedIds.has(c.id),
        };
    }),
    [catalogo, unlockedIds],
);

    const [filtro, setFiltro] = useState<string>(FILTRO_TODOS);
    const itemsFiltrados = useMemo(
        () => filtro === FILTRO_TODOS ? items : items.filter(i => i.categoria === filtro),
        [items, filtro],
    );

    // El contador y el % de la colección son siempre globales, no dependen del filtro.
    const totalCount = items.length;
    const unlockedCount = items.filter(i => !i.blocked).length;
    const unlockedPercent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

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
            <ScreenHeader title="Glosario" subtitle="Descubre y completa todos los sabores" />
            <View style={styles.collectionCard}>
                <Image
                    source={require('../assets/images/monster-claws.png')}
                    style={styles.collectionLogo}
                    resizeMode="contain"
                />
                <View style={styles.collectionCount}>
                    <Text style={styles.collectionLabel}>Tu colección</Text>
                    <Text style={styles.collectionUnlocked}>
                        {unlockedCount} <Text style={styles.collectionTotal}>/ {totalCount}</Text>
                    </Text>
                </View>
                <View style={styles.collectionDivider} />
                <View style={styles.collectionProgress}>
                    <Text style={styles.collectionLabel}>Progreso</Text>
                    <View style={styles.collectionProgressRow}>
                        <View style={styles.collectionBar}>
                            <ProgressBar value={unlockedCount} max={totalCount || 1} color={colors.primary} />
                        </View>
                        <Text style={styles.collectionPercent}>{unlockedPercent}%</Text>
                    </View>
                </View>
            </View>
            <FilterChips options={FILTROS} selected={filtro} onSelect={setFiltro} horizontalPadding={20} />
            {/* removeClippedSubviews={false}: con Fabric, el recorte de vistas fuera de pantalla
                (activado por defecto en Android) descuadra los hijos nativos y cierra la app en release
                ("addViewAt: failed to insert view ... IndexOutOfBoundsException"). */}
            <FlatList
                data={itemsFiltrados}
                keyExtractor={item => String(item.id)}
                removeClippedSubviews={false}
                numColumns={3}
                columnWrapperStyle={styles.gridRow}
                contentContainerStyle={styles.gridContent}
                renderItem={({item}) => (
                    <GlosarioCustomGridItem
                        sabor={item.sabor}
                        categoria={item.categoria}
                        imagen={item.imagen}
                        blocked={item.blocked}
                        onPress={() => push({ name: 'fichaProducto', idMonster: item.id })}
                    />
                )}
            />
        </View>
    )
}

export default GlossaryScreen;