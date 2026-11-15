import { ComponentRef, useRef, useState } from 'react';
import { Dimensions, Image, ImageSourcePropType, Modal, Pressable, Text, View } from 'react-native';
import sharedStyles from '../styles';
import colors from '../colors';
import EnergyIcon from '../assets/icons/energy.svg';
import SugarIcon from '../assets/icons/sugar.svg';
import TrashIcon from '../assets/icons/trash.svg';
import PencilIcon from '../assets/icons/pencil.svg';

const styles = sharedStyles.consumoCustomRow;

const MENU_ALTO_OPCION = 50; // alto aproximado de cada opción del desplegable, para decidir si cabe debajo de la fila
const MENU_MARGEN = 6;

type Props = {
    sabor: string,
    fecha: string,
    imagen: ImageSourcePropType | null,
    cafeinaMg: number,
    azucarG: number,
    onPress?: () => void,
    /** Si se pasa onEdit y/o onDelete, mantener pulsada la fila abre un desplegable con esas opciones. */
    onEdit?: () => void,
    onDelete?: () => void,
}

function ConsumoCustomRow({ sabor, fecha, imagen, cafeinaMg, azucarG, onPress, onEdit, onDelete }: Props) {
    const rowRef = useRef<ComponentRef<typeof View>>(null);
    // Posición del desplegable en coordenadas de ventana, o null si está cerrado
    const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null);
    const tieneMenu = onEdit !== undefined || onDelete !== undefined;

    function abrirMenu() {
        const altoMenu = ((onEdit ? 1 : 0) + (onDelete ? 1 : 0)) * MENU_ALTO_OPCION;
        rowRef.current?.measureInWindow((x, y, width, height) => {
            const { width: anchoVentana, height: altoVentana } = Dimensions.get('window');
            const cabeDebajo = y + height + MENU_MARGEN + altoMenu < altoVentana;
            setMenuPos({
                top: cabeDebajo ? y + height + MENU_MARGEN : y - altoMenu - MENU_MARGEN,
                right: anchoVentana - (x + width),
            });
        });
    }

    function elegir(accion?: () => void) {
        setMenuPos(null);
        accion?.();
    }

    return (
        <>
            <Pressable
                ref={rowRef}
                style={[styles.container, menuPos && styles.containerSeleccionado]}
                onPress={onPress}
                onLongPress={tieneMenu ? abrirMenu : undefined}
                accessibilityRole="button">
                {imagen && <Image source={imagen} style={styles.imagen} resizeMode="contain" />}
                <View style={styles.info}>
                    <Text style={styles.sabor}>{sabor}</Text>
                    <Text style={styles.fecha}>{fecha}</Text>
                </View>
                <View style={styles.stats}>
                    <View style={styles.statBlock}>
                        <EnergyIcon color={colors.primary} width={16.8} height={16.8} style={styles.statIcon} />
                        <View>
                            <Text style={styles.statValue}>{cafeinaMg} mg</Text>
                            <Text style={styles.statLabel}>cafeína</Text>
                        </View>
                    </View>
                    <View style={styles.statBlock}>
                        <SugarIcon color={colors.secondary} width={16.8} height={16.8} style={styles.statIcon} />
                        <View>
                            <Text style={styles.statValue}>{azucarG} g</Text>
                            <Text style={styles.statLabel}>azúcar</Text>
                        </View>
                    </View>
                </View>
                <Text style={styles.chevron}>›</Text>
            </Pressable>

            {menuPos && (
                <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade"
                    onRequestClose={() => setMenuPos(null)}>
                    {/* Pulsar fuera del desplegable lo cierra */}
                    <Pressable style={styles.menuOverlay} onPress={() => setMenuPos(null)}>
                        <View style={[styles.menu, { top: menuPos.top, right: menuPos.right }]}>
                            {onEdit && (
                                <Pressable
                                    style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPulsado]}
                                    onPress={() => elegir(onEdit)}
                                    accessibilityRole="button">
                                    <PencilIcon color={colors.text} width={18} height={18} />
                                    <Text style={styles.menuItemTexto}>Editar entrada</Text>
                                </Pressable>
                            )}
                            {onEdit && onDelete && <View style={styles.menuSeparador} />}
                            {onDelete && (
                                <Pressable
                                    style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPulsado]}
                                    onPress={() => elegir(onDelete)}
                                    accessibilityRole="button">
                                    <TrashIcon color={colors.danger} width={18} height={18} />
                                    <Text style={styles.menuItemTextoPeligro}>Eliminar entrada del historial</Text>
                                </Pressable>
                            )}
                        </View>
                    </Pressable>
                </Modal>
            )}
        </>
    );
}

export default ConsumoCustomRow;
