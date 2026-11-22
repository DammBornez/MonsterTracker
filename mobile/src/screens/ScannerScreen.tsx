/**
 * Vista con el escáner de códigos de barras para registrarlas monster 
 */

import { useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, StyleSheet, Text, TextInput, ToastAndroid, View } from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera'
import { CodeScanner } from 'react-native-vision-camera';
import { useCameraPermission } from 'react-native-vision-camera'
import { fetchCatalogoByBarcodeLocal } from '../database/catalogRepository';
import { postConsumoLocal } from '../database/consumoRepository';
import { resetDatabaseForTesting } from '../database/db';
import { useStackNavigation } from '../navigation/StackNavigation';
import sharedStyles from '../styles';
import colors from '../colors';

const styles = sharedStyles.scanner;
const modalStyles = sharedStyles.modal;

/** true mientras la app está en primer plano (AppState 'active'). */
function useIsForeground(): boolean {
    const [isForeground, setIsForeground] = useState(AppState.currentState === 'active');

    useEffect(() => {
        const sub = AppState.addEventListener('change', state => setIsForeground(state === 'active'));
        return () => sub.remove();
    }, []);

    return isForeground;
}

function ScannerScreen() {

    const { hasPermission, requestPermission } = useCameraPermission()
    // Solo en primer plano: el diálogo de permisos manda la app a segundo plano y la ventana
    // se recoloca; si la cámara arranca entonces, la vista previa se queda con el tamaño
    // antiguo (franja negra abajo). Así arranca al volver, con el tamaño definitivo.
    // (No hace falta "isFocused": al cambiar de pestaña la pantalla se desmonta entera.)
    const isActive = useIsForeground()
    const device = useCameraDevice('back');
    const isProcessing = useRef(false);
    const lastScanned = useRef<{ barcode: string; at: number } | null>(null);
    const COOLDOWN_MS = 3000; // no reprocesar el mismo código antes de 3s

    const [manualModalVisible, setManualModalVisible] = useState(false);
    const [manualCode, setManualCode] = useState('');
    const { goToTab } = useStackNavigation();

    async function handleBarcodeScanned(barcode: string) {
        try {
            const producto = await fetchCatalogoByBarcodeLocal(barcode);
            if (!producto) {
                return; // código no reconocido: se ignora en silencio y se sigue escaneando
            }
            await postConsumoLocal(producto.id, 1);
            ToastAndroid.show(`${producto.nombre} (${producto.sabor ?? 'sin sabor'})`, ToastAndroid.SHORT);
            // Salir del escáner al registrar: desmonta la cámara (evita escaneos
            // múltiples) y la pantalla de inicio se vuelve a montar con la nueva lata
            goToTab('inicio');
        } catch {
            ToastAndroid.show('Error al consultar el catálogo', ToastAndroid.LONG);
        } finally {
            isProcessing.current = false;
        }
    }

    const codeScanner = useCodeScanner({
        codeTypes: ['ean-13', 'upc-a'],
        onCodeScanned: (codes) => {
            if (isProcessing.current) return;
            const code = codes[0];
            if (!code?.value) return;

            const normalizedValue = normalizeBarcode(code.value, code.type);
            const ahora = Date.now();
            const anterior = lastScanned.current;

            if (anterior && anterior.barcode === normalizedValue && ahora - anterior.at < COOLDOWN_MS) {
                return; // mismo código, demasiado reciente — ignorar
            }

            lastScanned.current = { barcode: normalizedValue, at: ahora };
            isProcessing.current = true;
            handleBarcodeScanned(normalizedValue);
        },
    });

    useEffect(() => { if (!hasPermission) requestPermission()}, [hasPermission])

    function handleManualSubmit() {
        const trimmed = manualCode.trim();
        if (!/^\d{12,13}$/.test(trimmed)) {
            if (trimmed === 'DELETE') {
                setManualModalVisible(false);
                setManualCode('');
                resetDatabaseForTesting()
                    .then(() => ToastAndroid.show('BD reiniciada (solo pruebas)', ToastAndroid.LONG))
                    .catch(() => ToastAndroid.show('Error al reiniciar la BD', ToastAndroid.LONG));
                return;
            }
            ToastAndroid.show('Código inválido: deben ser 12 o 13 dígitos', ToastAndroid.LONG);
            return;
        }
        if (isProcessing.current) return;

        isProcessing.current = true;
        setManualModalVisible(false);
        setManualCode('');
        handleBarcodeScanned(normalizeManualBarcode(trimmed));
    }

    if (!hasPermission) return null
    if (device == null) return null

    return (
        // collapsable={false}: que React Native no elimine esta vista. VisionCamera recoloca la
        // cámara en (0, 0) de su padre al añadir la vista previa; si el padre fuera el contenedor
        // de fuera, quedaría por detrás de la barra de estado y con una franja negra abajo.
        <View style={{ flex: 1 }} collapsable={false}>
            <Camera
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={isActive}
              codeScanner={codeScanner}
              enableZoomGesture={true}
              androidPreviewViewType="texture-view"
            />

            <Pressable style={styles.manualEntryButton} onPress={() => setManualModalVisible(true)}>
                <Text style={styles.manualEntryButtonText}>Introducirlo a mano</Text>
            </Pressable>

            <Modal
              visible={manualModalVisible}
              transparent
              animationType="fade"
              onRequestClose={() => setManualModalVisible(false)}
            >
                <View style={modalStyles.overlay}>
                    <View style={modalStyles.card}>
                        <Text style={modalStyles.title}>Introducir código de barras</Text>
                        <TextInput
                          style={modalStyles.input}
                          value={manualCode}
                          onChangeText={setManualCode}
                          keyboardType="default"
                          autoCapitalize="characters"
                          maxLength={13}
                          placeholder="EAN-13 o UPC-A"
                          placeholderTextColor={colors.textDim}
                          autoFocus
                        />
                        <View style={modalStyles.actions}>
                            <Pressable
                              style={modalStyles.cancelButton}
                              onPress={() => { setManualModalVisible(false); setManualCode(''); }}
                            >
                                <Text style={modalStyles.cancelButtonText}>Cancelar</Text>
                            </Pressable>
                            <Pressable style={modalStyles.submitButton} onPress={handleManualSubmit}>
                                <Text style={modalStyles.submitButtonText}>Buscar</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    )
}

function normalizeBarcode(value: string, type: string): string {
  if (type === 'upc-a' && value.length === 12) {
    return '0' + value;
  }
  return value;
}

function normalizeManualBarcode(value: string): string {
  if (value.length === 12) {
    return '0' + value;
  }
  return value;
}

export default ScannerScreen;