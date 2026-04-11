import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  ActivityIndicator, Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { EventCard } from '../../src/components/EventCard';
import { eventService, Event } from '../../src/services/api';

export default function AgendaScreen() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', description: '', date: '', time: '', location: '', event_type: 'geral' });

  const fetchEvents = useCallback(async () => {
    try { setEvents((await eventService.getAll()).data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchEvents(); setRefreshing(false); }, [fetchEvents]);
  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleCreate = async () => {
    if (!newEvent.title || !newEvent.date || !newEvent.time) { Alert.alert('Erro', 'Preencha título, data e hora.'); return; }
    try {
      await eventService.create(newEvent);
      setModalVisible(false);
      setNewEvent({ title: '', description: '', date: '', time: '', location: '', event_type: 'geral' });
      fetchEvents();
    } catch (e) { Alert.alert('Erro', 'Não foi possível criar.'); }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Eliminar', 'Eliminar este evento?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { try { await eventService.delete(id); fetchEvents(); } catch (e) { Alert.alert('Erro', 'Falhou.'); } } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Agenda</Text>
          <Text style={styles.subtitle}>Próximos eventos da igreja</Text>
        </View>
        {isAdmin && (
          <TouchableOpacity testID="add-event-btn" style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={24} color="#FFF" />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#B91C1C" /></View>
      ) : (
        <ScrollView style={styles.content} contentContainerStyle={styles.contentPad}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#B91C1C" />}
          showsVerticalScrollIndicator={false}>
          {events.length === 0 ? (
            <View style={styles.empty}><Ionicons name="calendar-outline" size={64} color="#4B5563" /><Text style={styles.emptyText}>Nenhum evento</Text></View>
          ) : events.map((e) => (
            <View key={e.id}>
              <EventCard event={e} />
              {isAdmin && (
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(e.id)}>
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  <Text style={styles.deleteBtnText}>Eliminar</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo Evento</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}><Ionicons name="close" size={24} color="#9CA3AF" /></TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Título *</Text>
              <TextInput style={styles.input} placeholder="Nome do evento" placeholderTextColor="#6B7280" value={newEvent.title} onChangeText={t => setNewEvent({...newEvent, title: t})} />
              <Text style={styles.label}>Descrição</Text>
              <TextInput style={[styles.input, {minHeight:80, textAlignVertical:'top'}]} placeholder="Descrição" placeholderTextColor="#6B7280" value={newEvent.description} onChangeText={t => setNewEvent({...newEvent, description: t})} multiline />
              <Text style={styles.label}>Data * (AAAA-MM-DD)</Text>
              <TextInput style={styles.input} placeholder="2025-07-15" placeholderTextColor="#6B7280" value={newEvent.date} onChangeText={t => setNewEvent({...newEvent, date: t})} />
              <Text style={styles.label}>Hora *</Text>
              <TextInput style={styles.input} placeholder="19:00" placeholderTextColor="#6B7280" value={newEvent.time} onChangeText={t => setNewEvent({...newEvent, time: t})} />
              <Text style={styles.label}>Local</Text>
              <TextInput style={styles.input} placeholder="Local" placeholderTextColor="#6B7280" value={newEvent.location} onChangeText={t => setNewEvent({...newEvent, location: t})} />
              <Text style={styles.label}>Tipo</Text>
              <View style={styles.typeRow}>
                {['geral','culto','jovens'].map(t => (
                  <TouchableOpacity key={t} style={[styles.typeBtn, newEvent.event_type===t && styles.typeBtnActive]} onPress={() => setNewEvent({...newEvent, event_type: t})}>
                    <Text style={[styles.typeBtnText, newEvent.event_type===t && {color:'#FFF'}]}>{t.charAt(0).toUpperCase()+t.slice(1)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={styles.submitBtn} onPress={handleCreate}><Text style={styles.submitBtnText}>Criar Evento</Text></TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  subtitle: { fontSize: 14, color: '#9CA3AF', marginTop: 2 },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#B91C1C', alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  contentPad: { paddingHorizontal: 20, paddingBottom: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { color: '#9CA3AF', fontSize: 18, marginTop: 16 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EF444420', marginTop: -8, marginBottom: 12, gap: 4 },
  deleteBtnText: { color: '#EF4444', fontSize: 12, fontWeight: '500' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1F2937', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#374151', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  label: { color: '#D1D5DB', fontSize: 14, fontWeight: '500', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#374151', borderRadius: 12, padding: 14, color: '#FFF', fontSize: 16 },
  typeRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  typeBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#374151', alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#B91C1C' },
  typeBtnText: { color: '#9CA3AF', fontWeight: '500' },
  submitBtn: { backgroundColor: '#B91C1C', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
