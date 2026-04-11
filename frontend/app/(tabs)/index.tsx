import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  ActivityIndicator, Linking, Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { churchService, ChurchInfo } from '../../src/services/api';

export default function ChurchScreen() {
  const { isAdmin } = useAuth();
  const [churchInfo, setChurchInfo] = useState<ChurchInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [editData, setEditData] = useState<Partial<ChurchInfo>>({});

  const fetchData = useCallback(async () => {
    try { setChurchInfo((await churchService.getInfo()).data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchData(); setRefreshing(false); }, [fetchData]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const openEdit = () => {
    if (churchInfo) setEditData({ name: churchInfo.name, address: churchInfo.address, phone: churchInfo.phone, email: churchInfo.email, website: churchInfo.website, instagram: churchInfo.instagram, facebook: churchInfo.facebook, youtube: churchInfo.youtube, about: churchInfo.about });
    setEditModal(true);
  };

  const handleSave = async () => {
    try { await churchService.updateInfo(editData); setEditModal(false); fetchData(); Alert.alert('Sucesso', 'Informações atualizadas!'); }
    catch (e) { Alert.alert('Erro', 'Não foi possível atualizar.'); }
  };

  if (loading) return (<SafeAreaView style={styles.container} edges={['top']}><View style={styles.center}><ActivityIndicator size="large" color="#B91C1C" /></View></SafeAreaView>);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.contentPad}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#B91C1C" />} showsVerticalScrollIndicator={false}>
        
        <View style={styles.headerSection}>
          <View style={styles.iconCircle}><Ionicons name="home" size={48} color="#B91C1C" /></View>
          <Text style={styles.churchName}>{churchInfo?.name || 'Igreja'}</Text>
          {isAdmin && (
            <TouchableOpacity style={styles.editBtn} onPress={openEdit}>
              <Ionicons name="create-outline" size={18} color="#FFF" />
              <Text style={styles.editBtnText}>Editar Informações</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre Nós</Text>
          <View style={styles.card}><Text style={styles.aboutText}>{churchInfo?.about || 'Sem informação.'}</Text></View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Localização</Text>
          <TouchableOpacity style={styles.card} onPress={() => churchInfo?.address && Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(churchInfo.address)}`)}>
            <View style={styles.cardRow}>
              <View style={[styles.cardIcon, {backgroundColor:'#EF444420'}]}><Ionicons name="location" size={24} color="#EF4444" /></View>
              <View style={styles.cardContent}><Text style={styles.cardLabel}>Endereço</Text><Text style={styles.cardValue}>{churchInfo?.address || '-'}</Text></View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contactos</Text>
          <TouchableOpacity style={styles.card} onPress={() => churchInfo?.phone && Linking.openURL(`tel:${churchInfo.phone}`)}>
            <View style={styles.cardRow}>
              <View style={[styles.cardIcon, {backgroundColor:'#10B98120'}]}><Ionicons name="call" size={24} color="#10B981" /></View>
              <View style={styles.cardContent}><Text style={styles.cardLabel}>Telefone</Text><Text style={styles.cardValue}>{churchInfo?.phone || '-'}</Text></View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.card} onPress={() => churchInfo?.email && Linking.openURL(`mailto:${churchInfo.email}`)}>
            <View style={styles.cardRow}>
              <View style={[styles.cardIcon, {backgroundColor:'#3B82F620'}]}><Ionicons name="mail" size={24} color="#3B82F6" /></View>
              <View style={styles.cardContent}><Text style={styles.cardLabel}>Email</Text><Text style={styles.cardValue}>{churchInfo?.email || '-'}</Text></View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.card} onPress={() => churchInfo?.website && Linking.openURL(churchInfo.website)}>
            <View style={styles.cardRow}>
              <View style={[styles.cardIcon, {backgroundColor:'#8B5CF620'}]}><Ionicons name="globe" size={24} color="#8B5CF6" /></View>
              <View style={styles.cardContent}><Text style={styles.cardLabel}>Website</Text><Text style={styles.cardValue}>{churchInfo?.website || '-'}</Text></View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Redes Sociais</Text>
          <View style={styles.socialRow}>
            {churchInfo?.instagram && (<TouchableOpacity style={[styles.socialBtn, {backgroundColor:'#E1306C20'}]} onPress={() => Linking.openURL(`https://instagram.com/${churchInfo.instagram.replace('@','')}`)}>
              <Ionicons name="logo-instagram" size={28} color="#E1306C" /><Text style={styles.socialText}>Instagram</Text>
            </TouchableOpacity>)}
            {churchInfo?.facebook && (<TouchableOpacity style={[styles.socialBtn, {backgroundColor:'#1877F220'}]} onPress={() => Linking.openURL(`https://facebook.com/${churchInfo.facebook}`)}>
              <Ionicons name="logo-facebook" size={28} color="#1877F2" /><Text style={styles.socialText}>Facebook</Text>
            </TouchableOpacity>)}
            {churchInfo?.youtube && (<TouchableOpacity style={[styles.socialBtn, {backgroundColor:'#FF000020'}]} onPress={() => Linking.openURL(`https://youtube.com/${churchInfo.youtube}`)}>
              <Ionicons name="logo-youtube" size={28} color="#FF0000" /><Text style={styles.socialText}>YouTube</Text>
            </TouchableOpacity>)}
          </View>
        </View>
      </ScrollView>

      <Modal visible={editModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}><Text style={styles.modalTitle}>Editar Igreja</Text><TouchableOpacity onPress={() => setEditModal(false)}><Ionicons name="close" size={24} color="#9CA3AF" /></TouchableOpacity></View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                { key: 'name', label: 'Nome', ph: 'Nome da igreja' },
                { key: 'address', label: 'Endereço', ph: 'Endereço completo' },
                { key: 'phone', label: 'Telefone', ph: '+351 912 345 678' },
                { key: 'email', label: 'Email', ph: 'email@igreja.pt' },
                { key: 'website', label: 'Website', ph: 'https://...' },
                { key: 'instagram', label: 'Instagram', ph: '@usuario' },
                { key: 'facebook', label: 'Facebook', ph: 'NomeDaPagina' },
                { key: 'youtube', label: 'YouTube', ph: 'NomeDoCanal' },
              ].map(f => (
                <View key={f.key}>
                  <Text style={styles.label}>{f.label}</Text>
                  <TextInput style={styles.input} placeholder={f.ph} placeholderTextColor="#6B7280" value={(editData as any)[f.key] || ''} onChangeText={t => setEditData({...editData, [f.key]: t})} />
                </View>
              ))}
              <Text style={styles.label}>Sobre</Text>
              <TextInput style={[styles.input, {minHeight:100, textAlignVertical:'top'}]} placeholder="Descrição..." placeholderTextColor="#6B7280" value={editData.about || ''} onChangeText={t => setEditData({...editData, about: t})} multiline />
              <TouchableOpacity style={styles.submitBtn} onPress={handleSave}><Text style={styles.submitBtnText}>Guardar</Text></TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  contentPad: { paddingHorizontal: 20, paddingBottom: 40 },
  headerSection: { alignItems: 'center', paddingVertical: 32 },
  iconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#B91C1C20', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  churchName: { fontSize: 28, fontWeight: 'bold', color: '#FFF', textAlign: 'center' },
  editBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#B91C1C', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, marginTop: 16, gap: 6 },
  editBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#FFF', marginBottom: 12 },
  card: { backgroundColor: '#1F2937', borderRadius: 16, padding: 16, marginBottom: 10 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  cardIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  cardContent: { flex: 1 },
  cardLabel: { fontSize: 12, color: '#9CA3AF', marginBottom: 2 },
  cardValue: { fontSize: 15, color: '#FFF', fontWeight: '500' },
  aboutText: { fontSize: 15, color: '#D1D5DB', lineHeight: 24 },
  socialRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  socialBtn: { flex: 1, minWidth: 100, alignItems: 'center', paddingVertical: 20, borderRadius: 16 },
  socialText: { color: '#D1D5DB', fontSize: 13, fontWeight: '500', marginTop: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1F2937', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#374151', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  label: { color: '#D1D5DB', fontSize: 14, fontWeight: '500', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#374151', borderRadius: 12, padding: 14, color: '#FFF', fontSize: 16 },
  submitBtn: { backgroundColor: '#B91C1C', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
