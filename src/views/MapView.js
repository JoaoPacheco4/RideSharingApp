import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Alert, 
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView 
} from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import LocationController from '../controllers/locationController';
import NotificationController from '../controllers/notificationController';

/**
 * Componente principal com integração de mapa e notificações
 * Agora inclui interface para testar notificações push
 */
const MapScreen = () => {
  // Estados para localização
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWatching, setIsWatching] = useState(false);

  // Estados para notificações
  const [notificationToken, setNotificationToken] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(false);
  const [isTestingNotification, setIsTestingNotification] = useState(false);
  const [lastNotification, setLastNotification] = useState(null);

  // Refs
  const mapRef = useRef(null);
  const locationController = useRef(new LocationController());
  const notificationController = useRef(new NotificationController());

  /**
   * Efeito para inicialização quando o componente monta
   */
  useEffect(() => {
    initializeApp();
    
    // Cleanup quando o componente desmonta
    return () => {
      if (isWatching) {
        locationController.current.stopWatchingLocation();
      }
      notificationController.current.cleanup();
    };
  }, []);

  /**
   * Inicializa a aplicação (localização e notificações)
   */
  const initializeApp = async () => {
    try {
      await loadInitialLocation();
      await setupNotifications();
    } catch (error) {
      console.error('Erro na inicialização:', error);
    }
  };

  /**
   * Configura o sistema de notificações
   */
  const setupNotifications = async () => {
    try {
      // Configura o comportamento das notificações
      await notificationController.current.configureNotifications();
      
      // Registra para notificações push
      const result = await notificationController.current.registerForPushNotificationsAsync();
      
      setNotificationToken(result.token);
      setNotificationPermission(result.granted);
      
      console.log('Notificações configuradas com sucesso');
    } catch (error) {
      console.error('Erro na configuração de notificações:', error);
      setErrorMsg(`Erro nas notificações: ${error.message}`);
    }
  };

  /**
   * Carrega a localização inicial do usuário
   */
  const loadInitialLocation = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      
      const coords = await locationController.current.getCurrentLocation();
      setLocation(coords);
      
      // Centraliza o mapa na localização do usuário
      if (mapRef.current && coords) {
        mapRef.current.animateToRegion({
          ...coords,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }, 1000);
      }
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Envia uma notificação de teste
   */
  const handleTestNotification = async () => {
    try {
      setIsTestingNotification(true);
      await notificationController.current.sendTestNotification();
      Alert.alert('Sucesso', 'Notificação de teste enviada!');
    } catch (error) {
      Alert.alert('Erro', `Falha ao enviar notificação: ${error.message}`);
    } finally {
      setIsTestingNotification(false);
    }
  };

  /**
   * Envia notificação simulando cenário real de carona
   */
  const handleRideNotification = async (type) => {
    try {
      setIsTestingNotification(true);
      await notificationController.current.sendRideNotification(type);
      Alert.alert('Sucesso', 'Notificação de carona enviada!');
    } catch (error) {
      Alert.alert('Erro', `Falha ao enviar notificação: ${error.message}`);
    } finally {
      setIsTestingNotification(false);
    }
  };

  // Renderização de loading
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Inicializando aplicação...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Mapa */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: location?.latitude || -23.5505,
          longitude: location?.longitude || -46.6333,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={true}
        rotateEnabled={true}
      >
        {location && (
          <>
            <Marker
              coordinate={location}
              title="Sua Localização"
              description="Você está aqui!"
              pinColor="#007AFF"
            />
            <Circle
              center={location}
              radius={50}
              strokeColor="rgba(0, 122, 255, 0.5)"
              fillColor="rgba(0, 122, 255, 0.2)"
            />
          </>
        )}
      </MapView>

      {/* Painel de Controle de Notificações */}
      <View style={styles.notificationPanel}>
        <Text style={styles.panelTitle}>🔔 Notificações</Text>
        
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Status:</Text>
          <Text style={[
            styles.statusValue, 
            notificationPermission ? styles.statusGranted : styles.statusDenied
          ]}>
            {notificationPermission ? 'Permitido' : 'Negado'}
          </Text>
        </View>

        {notificationToken && (
          <View style={styles.tokenContainer}>
            <Text style={styles.tokenLabel}>Token:</Text>
            <Text style={styles.tokenValue} numberOfLines={1} ellipsizeMode="middle">
              {notificationToken}
            </Text>
          </View>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.buttonsContainer}>
          <TouchableOpacity 
            style={[styles.notificationButton, styles.testButton]}
            onPress={handleTestNotification}
            disabled={isTestingNotification}
          >
            <Text style={styles.buttonText}>
              {isTestingNotification ? '⏳' : '🔔'} Teste
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.notificationButton, styles.rideButton]}
            onPress={() => handleRideNotification('ride_update')}
            disabled={isTestingNotification}
          >
            <Text style={styles.buttonText}>🚗 Atualização</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.notificationButton, styles.arrivalButton]}
            onPress={() => handleRideNotification('driver_arrival')}
            disabled={isTestingNotification}
          >
            <Text style={styles.buttonText}>📍 Chegada</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.notificationButton, styles.promotionButton]}
            onPress={() => handleRideNotification('promotion')}
            disabled={isTestingNotification}
          >
            <Text style={styles.buttonText}>🎁 Promoção</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Botões de controle do mapa */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={loadInitialLocation}
        >
          <Text style={styles.controlButtonText}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Mensagem de erro */}
      {errorMsg && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{errorMsg}</Text>
        </View>
      )}
    </View>
  );
};

// Estilos atualizados
const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  notificationPanel: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  statusGranted: {
    color: '#4CAF50',
  },
  statusDenied: {
    color: '#FF3B30',
  },
  tokenContainer: {
    marginBottom: 12,
  },
  tokenLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  tokenValue: {
    fontSize: 10,
    color: '#888',
    backgroundColor: '#f0f0f0',
    padding: 4,
    borderRadius: 4,
  },
  buttonsContainer: {
    flexDirection: 'row',
  },
  notificationButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testButton: {
    backgroundColor: '#007AFF',
  },
  rideButton: {
    backgroundColor: '#4CAF50',
  },
  arrivalButton: {
    backgroundColor: '#FF9500',
  },
  promotionButton: {
    backgroundColor: '#9C27B0',
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  controlsContainer: {
    position: 'absolute',
    top: 200,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 8,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonText: {
    fontSize: 18,
  },
  errorBanner: {
    position: 'absolute',
    bottom: 20,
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