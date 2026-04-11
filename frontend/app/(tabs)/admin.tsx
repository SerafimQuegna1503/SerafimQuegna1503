import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { userService, seedData, User } from '../../src/services/api';

export default function AdminScreen() {
  const { logout, user: currentUser, deleteAccount } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await userService.getAll();
      setUsers(res.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  }, [fetchUsers]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleAdmin = async (userId: string, isAdmin: boolean) => {
    const action = isAdmin ? 'remover admin' : 'tornar admin';
    Alert.alert('Confirmar', `Deseja ${action} este utilizador?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          try {
            if (isAdmin) { await userService.removeAdmin(userId); }
            else { await userService.makeAdmin(userId); }
            fetchUsers();
          } catch (error: any) {
            Alert.alert('Erro', error.response?.data?.detail || 'Erro ao atualizar.');
          }
        },
      },
    ]);
  };

  const handleDeleteUser = async (userId: string) => {
    Alert.alert('Eliminar', 'Eliminar este utilizador?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          try { await userService.delete(userId); fetchUsers(); }
          catch (error: any) { Alert.alert('Erro', error.response?.data?.detail || 'Erro ao eliminar.'); }
        },
      },
    ]);
  };

  const handleSeedData = async () => {
    Alert.alert('Carregar Dados', 'Substituir dados por dados de exemplo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Continuar',
        onPress: async () => {
          try {
            setLoading(true);
            await seedData();
            Alert.alert('Sucesso', 'Dados carregados!');
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível carregar.');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja terminar sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Eliminar Conta',
      'Tem a certeza que deseja eliminar a sua conta? Todos os seus dados serão permanentemente removidos. Esta ação não pode ser revertida.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar Conta',
          style: 'destructive',
          onPress: deleteAccount,
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Administração</Text>
          <Text style={styles.subtitle}>Gerir utilizadores e dados</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.headerButton} onPress={handleSeedData}>
            <Ionicons name="refresh" size={22} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.headerButton, { backgroundColor: '#EF444430' }]} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#B91C1C" />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#B91C1C" />}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>Utilizadores ({users.length})</Text>
          <Text style={styles.sectionSubtitle}>Toque no escudo para promover/remover admin</Text>

          {users.map((u) => (
            <View key={u.id} style={styles.userCard}>
              <View style={[styles.userAvatar, u.is_admin ? { backgroundColor: '#B91C1C30' } : { backgroundColor: '#37415180' }]}>
                <Ionicons name={u.is_admin ? 'shield-checkmark' : 'person'} size={24} color={u.is_admin ? '#B91C1C' : '#9CA3AF'} />
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {u.name} {u.id === currentUser?.id ? '(Eu)' : ''}
                </Text>
                <Text style={styles.userEmail}>{u.email}</Text>
                {u.is_admin && (
                  <View style={styles.adminBadge}>
                    <Text style={styles.adminBadgeText}>Administrador</Text>
                  </View>
                )}
              </View>
              {u.id !== currentUser?.id && (
                <View style={styles.userActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, u.is_admin ? { backgroundColor: '#F59E0B30' } : { backgroundColor: '#10B98130' }]}
                    onPress={() => handleToggleAdmin(u.id, u.is_admin)}
                  >
                    <Ionicons name={u.is_admin ? 'shield-outline' : 'shield-checkmark'} size={20} color={u.is_admin ? '#F59E0B' : '#10B981'} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: '#EF444420' }]}
                    onPress={() => handleDeleteUser(u.id)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Conta e Privacidade</Text>
          
          <TouchableOpacity style={styles.dangerButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#FFF" />
            <Text style={styles.dangerButtonText}>Terminar Sessão</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.dangerButton, { backgroundColor: '#EF4444' }]} onPress={handleDeleteAccount}>
            <Ionicons name="trash-outline" size={20} color="#FFF" />
            <Text style={styles.dangerButtonText}>Eliminar Minha Conta</Text>
          </TouchableOpacity>

          <Text style={styles.rgpdText}>
            Ao eliminar a conta, todos os seus dados pessoais serão permanentemente removidos conforme o RGPD.
          </Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  subtitle: { fontSize: 14, color: '#9CA3AF', marginTop: 2 },
  headerButtons: { flexDirection: 'row', gap: 10 },
  headerButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  contentContainer: { paddingHorizontal: 20, paddingBottom: 40 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#FFF', marginBottom: 4 },
  sectionSubtitle: { fontSize: 13, color: '#6B7280', marginBottom: 16 },
  userCard: { backgroundColor: '#1F2937', borderRadius: 16, padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  userAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  userInfo: { flex: 1 },
  userName: { color: '#FFF', fontSize: 16, fontWeight: '600', marginBottom: 2 },
  userEmail: { color: '#9CA3AF', fontSize: 13 },
  adminBadge: { backgroundColor: '#B91C1C30', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, marginTop: 4, alignSelf: 'flex-start' },
  adminBadgeText: { color: '#B91C1C', fontSize: 11, fontWeight: '600' },
  userActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, backgroundColor: '#374151', marginVertical: 24 },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#B91C1C',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  dangerButtonText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  rgpdText: { color: '#6B7280', fontSize: 12, textAlign: 'center', marginTop: 8, lineHeight: 18 },
});
