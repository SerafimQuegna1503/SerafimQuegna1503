import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  eventService,
  announcementService,
  youthGroupService,
  mediaService,
  churchService,
  Event,
  Announcement,
  YouthGroup,
  MediaContent,
  ChurchInfo,
} from '../../src/services/api';

type Section = 'church' | 'events' | 'announcements' | 'groups' | 'media';

export default function AdminScreen() {
  const [activeSection, setActiveSection] = useState<Section>('church');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Data states
  const [churchInfo, setChurchInfo] = useState<ChurchInfo | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [groups, setGroups] = useState<YouthGroup[]>([]);
  const [media, setMedia] = useState<MediaContent[]>([]);
  
  // Modal states
  const [churchModalVisible, setChurchModalVisible] = useState(false);
  const [editChurchInfo, setEditChurchInfo] = useState<Partial<ChurchInfo>>({});

  const fetchAllData = useCallback(async () => {
    try {
      const [churchRes, eventsRes, annRes, groupsRes, mediaRes] = await Promise.all([
        churchService.getInfo(),
        eventService.getAll(),
        announcementService.getAll(),
        youthGroupService.getAll(),
        mediaService.getAll(),
      ]);
      setChurchInfo(churchRes.data);
      setEvents(eventsRes.data);
      setAnnouncements(annRes.data);
      setGroups(groupsRes.data);
      setMedia(mediaRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
  }, [fetchAllData]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleUpdateChurchInfo = async () => {
    try {
      await churchService.updateInfo(editChurchInfo as any);
      setChurchModalVisible(false);
      fetchAllData();
      Alert.alert('Sucesso', 'Informações da igreja atualizadas!');
    } catch (error) {
      console.error('Error updating church info:', error);
      Alert.alert('Erro', 'Não foi possível atualizar as informações.');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    Alert.alert('Confirmar', 'Deseja eliminar este evento?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await eventService.delete(id);
            fetchAllData();
            Alert.alert('Sucesso', 'Evento eliminado!');
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível eliminar.');
          }
        },
      },
    ]);
  };

  const handleDeleteAnnouncement = async (id: string) => {
    Alert.alert('Confirmar', 'Deseja eliminar este comunicado?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await announcementService.delete(id);
            fetchAllData();
            Alert.alert('Sucesso', 'Comunicado eliminado!');
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível eliminar.');
          }
        },
      },
    ]);
  };

  const handleDeleteGroup = async (id: string) => {
    Alert.alert('Confirmar', 'Deseja eliminar este grupo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await youthGroupService.delete(id);
            fetchAllData();
            Alert.alert('Sucesso', 'Grupo eliminado!');
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível eliminar.');
          }
        },
      },
    ]);
  };

  const handleDeleteMedia = async (id: string) => {
    Alert.alert('Confirmar', 'Deseja eliminar este conteúdo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await mediaService.delete(id);
            fetchAllData();
            Alert.alert('Sucesso', 'Conteúdo eliminado!');
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível eliminar.');
          }
        },
      },
    ]);
  };

  const openChurchModal = () => {
    if (churchInfo) {
      setEditChurchInfo({
        name: churchInfo.name,
        address: churchInfo.address,
        phone: churchInfo.phone,
        email: churchInfo.email,
        website: churchInfo.website,
        instagram: churchInfo.instagram,
        facebook: churchInfo.facebook,
        youtube: churchInfo.youtube,
        about: churchInfo.about,
      });
    }
    setChurchModalVisible(true);
  };

  const sections = [
    { id: 'church' as Section, label: 'Igreja', icon: 'home' as const, color: '#8B5CF6' },
    { id: 'events' as Section, label: 'Eventos', icon: 'calendar' as const, color: '#3B82F6' },
    { id: 'announcements' as Section, label: 'Comunicados', icon: 'megaphone' as const, color: '#F59E0B' },
    { id: 'groups' as Section, label: 'Grupos', icon: 'people' as const, color: '#10B981' },
    { id: 'media' as Section, label: 'Média', icon: 'play-circle' as const, color: '#EF4444' },
  ];

  const renderChurchSection = () => (
    <View style={styles.sectionContent}>
      <TouchableOpacity style={styles.editMainButton} onPress={openChurchModal}>
        <Ionicons name="create-outline" size={20} color="#FFF" />
        <Text style={styles.editMainButtonText}>Editar Informações da Igreja</Text>
      </TouchableOpacity>
      
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Nome</Text>
        <Text style={styles.infoValue}>{churchInfo?.name || '-'}</Text>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Endereço</Text>
        <Text style={styles.infoValue}>{churchInfo?.address || '-'}</Text>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Telefone</Text>
        <Text style={styles.infoValue}>{churchInfo?.phone || '-'}</Text>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Email</Text>
        <Text style={styles.infoValue}>{churchInfo?.email || '-'}</Text>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Website</Text>
        <Text style={styles.infoValue}>{churchInfo?.website || '-'}</Text>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Instagram</Text>
        <Text style={styles.infoValue}>{churchInfo?.instagram || '-'}</Text>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Facebook</Text>
        <Text style={styles.infoValue}>{churchInfo?.facebook || '-'}</Text>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>YouTube</Text>
        <Text style={styles.infoValue}>{churchInfo?.youtube || '-'}</Text>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Sobre</Text>
        <Text style={styles.infoValue}>{churchInfo?.about || '-'}</Text>
      </View>
    </View>
  );

  const renderEventsSection = () => (
    <View style={styles.sectionContent}>
      <Text style={styles.itemCount}>{events.length} eventos</Text>
      {events.map((event) => (
        <View key={event.id} style={styles.itemCard}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{event.title}</Text>
            <Text style={styles.itemSubtitle}>{event.date} às {event.time}</Text>
            <Text style={styles.itemType}>{event.event_type}</Text>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteEvent(event.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderAnnouncementsSection = () => (
    <View style={styles.sectionContent}>
      <Text style={styles.itemCount}>{announcements.length} comunicados</Text>
      {announcements.map((ann) => (
        <View key={ann.id} style={styles.itemCard}>
          <View style={styles.itemInfo}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemTitle}>{ann.title}</Text>
              {ann.is_important && (
                <View style={styles.importantBadge}>
                  <Text style={styles.importantText}>Importante</Text>
                </View>
              )}
            </View>
            <Text style={styles.itemSubtitle} numberOfLines={2}>{ann.content}</Text>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteAnnouncement(ann.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderGroupsSection = () => (
    <View style={styles.sectionContent}>
      <Text style={styles.itemCount}>{groups.length} grupos</Text>
      {groups.map((group) => (
        <View key={group.id} style={styles.itemCard}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{group.name}</Text>
            <Text style={styles.itemSubtitle}>Líder: {group.leader}</Text>
            <Text style={styles.itemType}>{group.meeting_day} às {group.meeting_time}</Text>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteGroup(group.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderMediaSection = () => (
    <View style={styles.sectionContent}>
      <Text style={styles.itemCount}>{media.length} conteúdos</Text>
      {media.map((item) => (
        <View key={item.id} style={styles.itemCard}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemSubtitle} numberOfLines={1}>{item.url}</Text>
            <Text style={styles.itemType}>{item.media_type}</Text>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteMedia(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'church':
        return renderChurchSection();
      case 'events':
        return renderEventsSection();
      case 'announcements':
        return renderAnnouncementsSection();
      case 'groups':
        return renderGroupsSection();
      case 'media':
        return renderMediaSection();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Administração</Text>
        <Text style={styles.subtitle}>Gerir conteúdo do app</Text>
      </View>

      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {sections.map((section) => (
            <TouchableOpacity
              key={section.id}
              style={[
                styles.tab,
                activeSection === section.id && { backgroundColor: section.color },
              ]}
              onPress={() => setActiveSection(section.id)}
            >
              <Ionicons
                name={section.icon}
                size={18}
                color={activeSection === section.id ? '#FFF' : '#9CA3AF'}
              />
              <Text
                style={[
                  styles.tabText,
                  activeSection === section.id && styles.tabTextActive,
                ]}
              >
                {section.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#8B5CF6"
              colors={['#8B5CF6']}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {renderSection()}
        </ScrollView>
      )}

      {/* Church Info Modal */}
      <Modal
        visible={churchModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setChurchModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Editar Igreja</Text>
              <TouchableOpacity onPress={() => setChurchModalVisible(false)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Nome da Igreja</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome"
                placeholderTextColor="#6B7280"
                value={editChurchInfo.name || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, name: text })}
              />

              <Text style={styles.inputLabel}>Endereço</Text>
              <TextInput
                style={styles.input}
                placeholder="Endereço completo"
                placeholderTextColor="#6B7280"
                value={editChurchInfo.address || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, address: text })}
              />

              <Text style={styles.inputLabel}>Telefone</Text>
              <TextInput
                style={styles.input}
                placeholder="+351 912 345 678"
                placeholderTextColor="#6B7280"
                value={editChurchInfo.phone || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, phone: text })}
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="email@igreja.pt"
                placeholderTextColor="#6B7280"
                value={editChurchInfo.email || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Website</Text>
              <TextInput
                style={styles.input}
                placeholder="https://..."
                placeholderTextColor="#6B7280"
                value={editChurchInfo.website || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, website: text })}
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Instagram</Text>
              <TextInput
                style={styles.input}
                placeholder="@usuario"
                placeholderTextColor="#6B7280"
                value={editChurchInfo.instagram || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, instagram: text })}
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Facebook</Text>
              <TextInput
                style={styles.input}
                placeholder="NomeDaPagina"
                placeholderTextColor="#6B7280"
                value={editChurchInfo.facebook || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, facebook: text })}
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>YouTube</Text>
              <TextInput
                style={styles.input}
                placeholder="NomeDoCanal"
                placeholderTextColor="#6B7280"
                value={editChurchInfo.youtube || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, youtube: text })}
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Sobre a Igreja</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Descrição da igreja..."
                placeholderTextColor="#6B7280"
                value={editChurchInfo.about || ''}
                onChangeText={(text) => setEditChurchInfo({ ...editChurchInfo, about: text })}
                multiline
                numberOfLines={4}
              />

              <TouchableOpacity style={styles.submitButton} onPress={handleUpdateChurchInfo}>
                <Text style={styles.submitButtonText}>Guardar Alterações</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 2,
  },
  tabsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#374151',
    marginRight: 8,
    gap: 6,
  },
  tabText: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFF',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionContent: {
    marginTop: 8,
  },
  editMainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 20,
    gap: 8,
  },
  editMainButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  infoLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 4,
  },
  infoValue: {
    color: '#FFF',
    fontSize: 15,
  },
  itemCount: {
    color: '#9CA3AF',
    fontSize: 14,
    marginBottom: 12,
  },
  itemCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemSubtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    marginBottom: 4,
  },
  itemType: {
    color: '#8B5CF6',
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  importantBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  importantText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EF444420',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1F2937',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  inputLabel: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#374151',
    borderRadius: 12,
    padding: 14,
    color: '#FFF',
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
