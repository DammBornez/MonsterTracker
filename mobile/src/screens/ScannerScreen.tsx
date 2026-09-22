/**
 * Vista con el escáner de códigos de barras para registrarlas monster 
 */

import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera'
import { CodeScanner } from 'react-native-vision-camera';
import { useCameraPermission } from 'react-native-vision-camera'


function ScannerScreen() {

    const { hasPermission, requestPermission } = useCameraPermission()
    //const isFocused = useIsFocused()
    //const isForeground = useIsForeground()
    const isActive = true //isFocused && isForeground
    const device = useCameraDevice('back');
    const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: (codes) => {
        console.log(`Scanned ${codes.length} codes!`)
    }
    })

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
        />
    )
}

export default ScannerScreen;