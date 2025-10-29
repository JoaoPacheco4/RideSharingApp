import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Alert, 
  Dimensions,
  ActivityIndicator,
  TouchableOpacity 
} from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import LocationController from '../controllers/locationController';

/**
 * Componente de View para exibir mapa e localização do usuário
 * Responsável pela interface do usuário e interações visuais
 */
const MapScreen = () => {
  // Estados do componente
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWatching, setIsWatching] = useState(false);

  // Refs
  const mapRef = useRef(null);
  const locationController = useRef(new LocationController());

  /**
   * Efeito para carregar a localização inicial quando o componente monta
   */
  useEffect(() => {
    loadInitialLocation();
    
    // Cleanup: para o watch quando o componente desmonta
    return () => {
      if (isWatching) {
        locationController.current.stopWatchingLocation();
      }
    };
  }, []);

  /**
   * Carrega a localização inicial do usuário
   */
  const loadInitialLocation = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      
      const coords = await locationController.current.getCurrentLocation();
      setLocation(coords);
      
      // Anima o mapa para a localização do usuário
      if (mapRef.current && coords) {
        mapRef.current.animateToRegion({
          ...coords,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }, 1000);
      }
    } catch (error) {
      setErrorMsg(error.message);
      Alert.alert(
        'Localização', 
        error.message,
        [{ text: 'OK', onPress: () => console.log('Alerta fechado') }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Inicia o monitoramento contínuo da localização
   */
  const startWatchingLocation = async () => {
    try {
      await locationController.current.startWatchingLocation((newCoords) => {
        setLocation(newCoords);
        
        // Atualiza a posição do mapa suavemente
        if (mapRef.current) {
          mapRef.current.animateToRegion({
            ...newCoords,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }, 500);
        }
      });
      setIsWatching(true);
    } catch (error) {
      setErrorMsg(error.message);
    }
  };

  /**
   * Para o monitoramento contínuo
   */
  const stopWatchingLocation = () => {
    locationController.current.stopWatchingLocation();
    setIsWatching(false);
  };

  /**
   * Centraliza o mapa na localização atual do usuário
   */
  const centerMapOnUser = () => {
    if (mapRef.current && location) {
      mapRef.current.animateToRegion({
        ...location,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      }, 1000);
    }
  };

  // Renderização de estado de carregamento
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Obtendo sua localização...</Text>
      </View>
    );
  }

  // Renderização de erro
  if (errorMsg && !location) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{errorMsg}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={loadInitialLocation}
        >
          <Text style={styles.retryButtonText}>Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Renderização principal do mapa
  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: location?.latitude || -23.5505,
          longitude: location?.longitude || -46.6333,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation={false} // Usamos nosso próprio marcador
        showsMyLocationButton={false}
        showsCompass={true}
        rotateEnabled={true}
      >
        {/* Marcador da localização do usuário */}
        {location && (
          <>
            <Marker
              coordinate={location}
              title="Sua Localização"
              description="Você está aqui!"
              pinColor="#007AFF"
            />
            {/* Círculo para indicar precisão (raio simulado) */}
            <Circle
              center={location}
              radius={50}
              strokeColor="rgba(0, 122, 255, 0.5)"
              fillColor="rgba(0, 122, 255, 0.2)"
            />
          </>
        )}
      </MapView>

      {/* Botões de controle */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={centerMapOnUser}
        >
          <Text style={styles.controlButtonText}>📍</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.controlButton, 
            isWatching ? styles.stopButton : styles.watchButton
          ]}
          onPress={isWatching ? stopWatchingLocation : startWatchingLocation}
        >
          <Text style={styles.controlButtonText}>
            {isWatching ? '⏹️' : '🔍'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.controlButton}
          onPress={loadInitialLocation}
        >
          <Text style={styles.controlButtonText}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Barra de status */}
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>
          {isWatching ? 'Monitoramento ativo' : 'Localização estática'}
        </Text>
        {location && (
          <Text style={styles.coordsText}>
            {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
          </Text>
        )}
      </View>

      {/* Mensagem de erro flutuante */}
      {errorMsg && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{errorMsg}</Text>
        </View>
      )}
    </View>
  );
};

// Estilos do componente
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    padding: 20,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  controlsContainer: {
    position: 'absolute',
    top: 60,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
  },
  watchButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#FF3B30',
  },
  controlButtonText: {
    fontSize: 18,
  },
  statusBar: {
    position: 'absolute',
    bottom: 40,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  coordsText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  errorBanner: {
    position: 'absolute',
    top: 40,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    padding: 12,
    borderRadius: 8,
  },
  errorBannerText: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default MapScreen;