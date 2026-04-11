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
import { EventCard } from '../../src/components/EventCard';
import { YouthGroupCard } from '../../src/components/YouthGroupCard';
import { eventService, youthGroupService, Event, YouthGroup } from '../../src/services/api';

type TabType = 'events' | 'groups';

export default function YouthScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [groups, setGroups] = useState<YouthGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    leader: '',
    meeting_day: '',
    meeting_time: '',
    location: '',
  });

  const fetchData = useCallback(async () => {
    try {
      const [eventsRes, groupsRes] = await Promise.all([
        eventService.getByType('jovens'),
        youthGroupService.getAll(),
      ]);
      setEvents(eventsRes.data);
      setGroups(groupsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateGroup = async () => {
    if (!newGroup.name || !newGroup.leader || !newGroup.meeting_day) {
      Alert.alert('Erro', 'Por favor, preencha os campos obrigatórios.');
      return;
    }
    try {
      await youthGroupService.create(newGroup);
      setModalVisible(false);
      setNewGroup({
        name: '',
        description: '',
        leader: '',
        meeting_day: '',
        meeting_time: '',
        location: '',
      });
      fetchData();
      Alert.alert('Sucesso', 'Grupo criado com sucesso!');
    } catch (error) {
      console.error('Error creating group:', error);
      Alert.alert('Erro', 'Não foi possível criar o grupo.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Jovens</Text>
          <Text style={styles.subtitle}>Eventos e grupos para jovens</Text>
        </View>
        {activeTab === 'groups' && (
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={24} color="#FFF" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'events' && styles.tabActive]}
          onPress={() => setActiveTab('events')}
        >
          <Ionicons
            name="calendar"
            size={20}
            color={activeTab === 'events' ? '#FFF' : '#9CA3AF'}
          />
          <Text style={[styles.tabText, activeTab === 'events' && styles.tabTextActive]}>
            Eventos
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'groups' && styles.tabActive]}
          onPress={() => setActiveTab('groups')}
        >
          <Ionicons
            name="people"
            size={20}
            color={activeTab === 'groups' ? '#FFF' : '#9CA3AF'}
          />
          <Text style={[styles.tabText, activeTab === 'groups' && styles.tabTextActive]}>
            Células
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#10B981"
              colors={['#10B981']}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'events' ? (
            events.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="calendar-outline" size={64} color="#4B5563" />
                <Text style={styles.emptyText}>Nenhum evento para jovens</Text>
                <Text style={styles.emptySubtext}>Adicione eventos na aba Agenda</Text>
              </View>
            ) : (
              events.map((event) => <EventCard key={event.id} event={event} />)
            )
          ) : groups.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={64} color="#4B5563" />
              <Text style={styles.emptyText}>Nenhum grupo cadastrado</Text>
              <Text style={styles.emptySubtext}>Toque no + para adicionar</Text>
            </View>
          ) : (
            groups.map((group) => <YouthGroupCard key={group.id} group={group} />)
          )}
        </ScrollView>
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo Grupo/Célula</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Nome do Grupo *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Célula Fé"
                placeholderTextColor="#6B7280"
                value={newGroup.name}
                onChangeText={(text) => setNewGroup({ ...newGroup, name: text })}
              />

              <Text style={styles.inputLabel}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Descrição do grupo"
                placeholderTextColor="#6B7280"
                multiline
                numberOfLines={3}
                value={newGroup.description}
                onChangeText={(text) => setNewGroup({ ...newGroup, description: text })}
              />

              <Text style={styles.inputLabel}>Líder *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome do líder"
                placeholderTextColor="#6B7280"
                value={newGroup.leader}
                onChangeText={(text) => setNewGroup({ ...newGroup, leader: text })}
              />

              <Text style={styles.inputLabel}>Dia de Encontro *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Sexta-feira"
                placeholderTextColor="#6B7280"
                value={newGroup.meeting_day}
                onChangeText={(text) => setNewGroup({ ...newGroup, meeting_day: text })}
              />

              <Text style={styles.inputLabel}>Horário</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 20:00"
                placeholderTextColor="#6B7280"
                value={newGroup.meeting_time}
                onChangeText={(text) => setNewGroup({ ...newGroup, meeting_time: text })}
              />

              <Text style={styles.inputLabel}>Local</Text>
              <TextInput
                style={styles.input}
                placeholder="Local do encontro"
                placeholderTextColor="#6B7280"
                value={newGroup.location}
                onChangeText={(text) => setNewGroup({ ...newGroup, location: text })}
              />

              <TouchableOpacity style={styles.submitButton} onPress={handleCreateGroup}>
                <Text style={styles.submitButtonText}>Criar Grupo</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 10,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#374151',
    gap: 8,
  },
  tabActive: {
    backgroundColor: '#10B981',
  },
  tabText: {
    color: '#9CA3AF',
    fontSize: 15,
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
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 18,
    fontWeight: '500',
    marginTop: 16,
  },
  emptySubtext: {
    color: '#6B7280',
    fontSize: 14,
    marginTop: 4,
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#10B981',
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
