/**
 * Vista con el escáner de códigos de barras para registrarlas monster 
 */

import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ToastAndroid } from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera'
import { CodeScanner } from 'react-native-vision-camera';
import { useCameraPermission } from 'react-native-vision-camera'
import { fetchCatalogoByBarcodeLocal } from '../database/catalogRepository';
import { postConsumoLocal } from '../database/consumoRepository';


function ScannerScreen() {

    const { hasPermission, requestPermission } = useCameraPermission()
    //const isFocused = useIsFocused()
    //const isForeground = useIsForeground()
    const isActive = true //isFocused && isForeground
    const device = useCameraDevice('back');
    const isProcessing = useRef(false);
    const lastScanned = useRef<{ barcode: string; at: number } | null>(null);
    const COOLDOWN_MS = 3000; // no reprocesar el mismo código antes de 3s

    async function handleBarcodeScanned(barcode: string) {
        try {
            const producto = await fetchCatalogoByBarcodeLocal(barcode);
            if (producto) {
                await postConsumoLocal(producto.id, 1);
                ToastAndroid.show(`${producto.nombre} (${producto.sabor ?? 'sin sabor'})`, ToastAndroid.LONG);
            } else {
                ToastAndroid.show(`No está en el catálogo: ${barcode}`, ToastAndroid.LONG);
            }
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

    if (!hasPermission) return null 
    if (device == null) return null

    return (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isActive}
          codeScanner={codeScanner}
          enableZoomGesture={true}
          androidPreviewViewType="texture-view"
        />
    )
}

function normalizeBarcode(value: string, type: string): string {
  if (type === 'upc-a' && value.length === 12) {
    return '0' + value;
  }
  return value;
}

export default ScannerScreen;