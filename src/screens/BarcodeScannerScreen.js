import { useState } from 'react';
import { View, Text, Button, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';

export default function BarcodeScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [capturing, setCapturing] = useState(false);

  async function handleBarcodeScanned({ data }) {
    if (scanned) return;
    setScanned(true);
    setCapturing(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      let location = null;
      if (status === 'granted') {
        const result = await Location.getCurrentPositionAsync({});
        location = {
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
        };
      } else {
        Alert.alert(
          'Localização não disponível',
          'Permissão negada. O produto será salvo sem localização.',
        );
      }

      Alert.alert('Código lido', data, [
        {
          text: 'OK',
          onPress: () => {
            navigation.navigate('Home', {
              scannedBarcode: data,
              scannedLocation: location,
            });
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível capturar a localização.');
      setScanned(false);
    } finally {
      setCapturing(false);
    }
  }

  if (!permission) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <Text>Carregando permissões da câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <Text style={{ fontSize: 20, marginBottom: 20, textAlign: 'center' }}>
          Precisamos da permissão da câmera para ler o código de barras.
        </Text>

        <Button title="Permitir acesso à câmera" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />
      </View>

      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 20, marginBottom: 10 }}>
          Leitor de Código de Barras
        </Text>

        {capturing ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 20,
            }}
          >
            <ActivityIndicator size="small" />
            <Text style={{ marginLeft: 10 }}>Capturando localização...</Text>
          </View>
        ) : (
          <Text style={{ marginBottom: 20 }}>
            Aponte a câmera para um código de barras.
          </Text>
        )}

        {scanned && !capturing && (
          <Button
            title="Ler novamente"
            onPress={() => setScanned(false)}
          />
        )}
      </View>
    </View>
  );
}
