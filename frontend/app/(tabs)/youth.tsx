import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  ActivityIndicator, Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { EventCard } from '../../src/components/EventCard';
import { YouthGroupCard } from '../../src/components/YouthGroupCard';
import { eventService, youthGroupService, Event, YouthGroup } from '../../src/services/api';

type TabType = 'events' | 'groups';

export default function YouthScreen() {
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [groups, setGroups] = useState<YouthGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [groupModal, setGroupModal] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '', leader: '', meeting_day: '', meeting_time: '', location: '' });

  const fetchData = useCallback(async () => {
    try { const [e, g] = await Promise.all([eventService.getByType('jovens'), youthGroupService.getAll()]); setEvents(e.data); setGroups(g.data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchData(); setRefreshing(false); }, [fetchData]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreateGroup = async () => {
    if (!newGroup.name || !newGroup.leader) { Alert.alert('Erro', 'Preencha nome e líder.'); return; }
    try { await youthGroupService.create(newGroup); setGroupModal(false); setNewGroup({ name: '', description: '', leader: '', meeting_day: '', meeting_time: '', location: '' }); fetchData(); }
    catch (e) { Alert.alert('Erro', 'Não foi possível criar.'); }
  };

  const handleDeleteGroup = (id: string) => {
    Alert.alert('Eliminar', 'Eliminar este grupo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { try { await youthGroupService.delete(id); fetchData(); } catch (e) { Alert.alert('Erro', 'Falhou.'); } } },
    ]);
  };

  const handleDeleteEvent = (id: string) => {
    Alert.alert('Eliminar', 'Eliminar este evento?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { try { await eventService.delete(id); fetchData(); } catch (e) { Alert.alert('Erro', 'Falhou.'); } } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View><Text style={styles.title}>Jovens</Text><Text style={styles.subtitle}>Eventos e grupos</Text></View>
        {isAdmin && activeTab === 'groups' && (
          <TouchableOpacity style={styles.addButton} onPress={() => setGroupModal(true)}><Ionicons name="add" size={24} color="#FFF" /></TouchableOpacity>
        )}
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity style={[styles.tab, activeTab === 'events' && styles.tabActive]} onPress={() => setActiveTab('events')}>
          <Ionicons name="calendar" size={18} color={activeTab === 'events' ? '#FFF' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'events' && {color:'#FFF'}]}>Eventos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'groups' && styles.tabActive]} onPress={() => setActiveTab('groups')}>
          <Ionicons name="people" size={18} color={activeTab === 'groups' ? '#FFF' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'groups' && {color:'#FFF'}]}>Células</Text>
        </TouchableOpacity>
      </View>

      {loading ? (<View style={styles.center}><ActivityIndicator size="large" color="#10B981" /></View>) : (
        <ScrollView style={styles.content} contentContainerStyle={styles.contentPad}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10B981" />} showsVerticalScrollIndicator={false}>
          {activeTab === 'events' ? (
            events.length === 0 ? (<View style={styles.empty}><Ionicons name="calendar-outline" size={64} color="#4B5563" /><Text style={styles.emptyText}>Nenhum evento</Text></View>) :
            events.map(e => (<View key={e.id}><EventCard event={e} />{isAdmin && (<TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteEvent(e.id)}><Ionicons name="trash-outline" size={16} color="#EF4444" /><Text style={styles.deleteBtnText}>Eliminar</Text></TouchableOpacity>)}</View>))
          ) : (
            groups.length === 0 ? (<View style={styles.empty}><Ionicons name="people-outline" size={64} color="#4B5563" /><Text style={styles.emptyText}>Nenhum grupo</Text></View>) :
            groups.map(g => (<View key={g.id}><YouthGroupCard group={g} />{isAdmin && (<TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteGroup(g.id)}><Ionicons name="trash-outline" size={16} color="#EF4444" /><Text style={styles.deleteBtnText}>Eliminar</Text></TouchableOpacity>)}</View>))
          )}
        </ScrollView>
      )}

      <Modal visible={groupModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}><Text style={styles.modalTitle}>Novo Grupo</Text><TouchableOpacity onPress={() => setGroupModal(false)}><Ionicons name="close" size={24} color="#9CA3AF" /></TouchableOpacity></View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Nome *</Text><TextInput style={styles.input} placeholder="Nome" placeholderTextColor="#6B7280" value={newGroup.name} onChangeText={t => setNewGroup({...newGroup, name: t})} />
              <Text style={styles.label}>Descrição</Text><TextInput style={[styles.input,{minHeight:80,textAlignVertical:'top'}]} placeholder="Descrição" placeholderTextColor="#6B7280" value={newGroup.description} onChangeText={t => setNewGroup({...newGroup, description: t})} multiline />
              <Text style={styles.label}>Líder *</Text><TextInput style={styles.input} placeholder="Nome do líder" placeholderTextColor="#6B7280" value={newGroup.leader} onChangeText={t => setNewGroup({...newGroup, leader: t})} />
              <Text style={styles.label}>Dia</Text><TextInput style={styles.input} placeholder="Ex: Sexta-feira" placeholderTextColor="#6B7280" value={newGroup.meeting_day} onChangeText={t => setNewGroup({...newGroup, meeting_day: t})} />
              <Text style={styles.label}>Hora</Text><TextInput style={styles.input} placeholder="20:00" placeholderTextColor="#6B7280" value={newGroup.meeting_time} onChangeText={t => setNewGroup({...newGroup, meeting_time: t})} />
              <Text style={styles.label}>Local</Text><TextInput style={styles.input} placeholder="Local" placeholderTextColor="#6B7280" value={newGroup.location} onChangeText={t => setNewGroup({...newGroup, location: t})} />
              <TouchableOpacity style={styles.submitBtn} onPress={handleCreateGroup}><Text style={styles.submitBtnText}>Criar Grupo</Text></TouchableOpacity>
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
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF' }, subtitle: { fontSize: 14, color: '#9CA3AF', marginTop: 2 },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center' },
  tabRow: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 12, gap: 10 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, backgroundColor: '#374151', gap: 8 },
  tabActive: { backgroundColor: '#10B981' }, tabText: { color: '#9CA3AF', fontSize: 15, fontWeight: '600' },
  content: { flex: 1 }, contentPad: { paddingHorizontal: 20, paddingBottom: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingTop: 80 }, emptyText: { color: '#9CA3AF', fontSize: 18, marginTop: 16 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EF444420', marginTop: -8, marginBottom: 12, gap: 4 },
  deleteBtnText: { color: '#EF4444', fontSize: 12, fontWeight: '500' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1F2937', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#374151', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  label: { color: '#D1D5DB', fontSize: 14, fontWeight: '500', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#374151', borderRadius: 12, padding: 14, color: '#FFF', fontSize: 16 },
  submitBtn: { backgroundColor: '#10B981', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
