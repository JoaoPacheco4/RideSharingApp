import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import NotificationModel from '../models/notificationModel';

/**
 * Controller para gerenciar todas as operações de notificação
 * Responsável por permissões, tokens e envio de notificações
 */
class NotificationController {
  constructor() {
    this.notificationModel = new NotificationModel();
    this.isConfigured = false;
  }

  /**
   * Configura o comportamento das notificações
   * Deve ser chamado uma vez no início do app
   */
  async configureNotifications() {
    if (this.isConfigured) return;

    try {
      // Configura como as notificações são tratadas quando o app está em primeiro plano
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });

      // Listener para notificações recebidas com o app em foreground
      this.foregroundSubscription = Notifications.addNotificationReceivedListener(notification => {
        console.log('Notificação recebida em foreground:', notification);
        this.notificationModel.setLastNotification(notification);
      });

      // Listener para quando o usuário toca na notificação
      this.responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
        console.log('Usuário tocou na notificação:', response);
        // Aqui você pode navegar para uma tela específica baseada nos dados
      });

      this.isConfigured = true;
      console.log('Notificações configuradas com sucesso');
    } catch (error) {
      console.error('Erro ao configurar notificações:', error);
      throw error;
    }
  }

  /**
   * Solicita permissão para notificações e obtém o token push
   * @returns {Promise<Object>} Objeto com token e status de permissão
   */
  async registerForPushNotificationsAsync() {
    try {
      // Verifica se está rodando em dispositivo físico
      if (!Device.isDevice) {
        throw new Error('Notificações push só funcionam em dispositivos físicos');
      }

      // Verifica permissão atual
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Se não tem permissão, solicita
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      // Atualiza o status no model
      const isGranted = finalStatus === 'granted';
      this.notificationModel.setPermissionStatus(isGranted);

      if (!isGranted) {
        throw new Error('Permissão para notificações não concedida');
      }

      // Obtém o token push
      const token = (await Notifications.getExpoPushTokenAsync()).data;
      this.notificationModel.setExpoPushToken(token);

      console.log('Token de notificação obtido:', token);
      
      return {
        token,
        granted: true
      };
    } catch (error) {
      console.error('Erro ao registrar notificações:', error);
      this.notificationModel.setPermissionStatus(false);
      throw error;
    }
  }

  /**
   * Envia uma notificação de teste local
   * @param {string} title - Título da notificação
   * @param {string} body - Corpo da notificação
   * @param {Object} data - Dados extras (opcional)
   */
  async sendTestNotification(title = 'Teste de Notificação', body = 'Esta é uma notificação de teste do app de caronas!', data = {}) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: body,
          data: { 
            type: 'test',
            testId: Date.now().toString(),
            ...data 
          },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: {
          seconds: 1, // Dispara após 1 segundo
        },
      });
      console.log('Notificação de teste enviada com sucesso');
      return true;
    } catch (error) {
      console.error('Erro ao enviar notificação de teste:', error);
      throw error;
    }
  }

  /**
   * Envia uma notificação simulando um alerta real do app
   * @param {string} type - Tipo de notificação (ride_update, driver_arrival, etc)
   */
  async sendRideNotification(type = 'ride_update') {
    const notifications = {
      ride_update: {
        title: 'Atualização da Carona',
        body: 'Seu motorista está a 5 minutos do local de embarque',
        data: { type: 'ride_update', rideId: '12345' }
      },
      driver_arrival: {
        title: 'Motorista Chegando',
        body: 'Seu motorista chegou no local de embarque!',
        data: { type: 'driver_arrival', rideId: '12345' }
      },
      promotion: {
        title: 'Promoção Especial!',
        body: '20% de desconto na sua próxima carona ecológica',
        data: { type: 'promotion', discount: '20%' }
      }
    };

    const notification = notifications[type] || notifications.ride_update;
    
    try {
      await this.sendTestNotification(notification.title, notification.body, notification.data);
      return true;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Retorna o token push atual
   * @returns {string|null} Token do dispositivo
   */
  getExpoPushToken() {
    return this.notificationModel.getExpoPushToken();
  }

  /**
   * Retorna o status da permissão
   * @returns {boolean} Status da permissão
   */
  getPermissionStatus() {
    return this.notificationModel.isPermissionGranted();
  }

  /**
   * Limpa os listeners quando não forem mais necessários
   */
  cleanup() {
    if (this.foregroundSubscription) {
      this.foregroundSubscription.remove();
    }
    if (this.responseSubscription) {
      this.responseSubscription.remove();
    }
  }
}

export default NotificationController;