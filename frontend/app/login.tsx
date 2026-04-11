import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/context/AuthContext';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password || (!isLogin && !name)) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }
    if (!isLogin && !acceptedTerms) {
      Alert.alert('Erro', 'Deve aceitar a Política de Privacidade para criar conta.');
      return;
    }
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
      router.replace('/(tabs)');
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Ocorreu um erro. Tente novamente.';
      Alert.alert('Erro', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Image
              source={require('../assets/images/church-logo.jpg')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>Assembleia de Deus</Text>
            <Text style={styles.subtitle}>de Algés</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.formTitle}>
              {isLogin ? 'Entrar' : 'Criar Conta'}
            </Text>

            {!isLogin && (
              <>
                <Text style={styles.inputLabel}>Nome</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
                  <TextInput
                    testID="register-name-input"
                    style={styles.input}
                    placeholder="Seu nome"
                    placeholderTextColor="#6B7280"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>
              </>
            )}

            <Text style={styles.inputLabel}>Email</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                testID="login-email-input"
                style={styles.input}
                placeholder="seu@email.com"
                placeholderTextColor="#6B7280"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={styles.inputLabel}>Senha</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                testID="login-password-input"
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#6B7280"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>

            {!isLogin && (
              <TouchableOpacity
                style={styles.termsRow}
                onPress={() => setAcceptedTerms(!acceptedTerms)}
              >
                <View style={[styles.termsCheckbox, acceptedTerms && styles.termsCheckboxActive]}>
                  {acceptedTerms && <Ionicons name="checkmark" size={14} color="#FFF" />}
                </View>
                <Text style={styles.termsText}>
                  {'Li e aceito a '}
                  <Text
                    style={styles.termsLink}
                    onPress={() => setShowPrivacy(true)}
                  >
                    Política de Privacidade
                  </Text>
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              testID="login-submit-button"
              style={[styles.submitButton, loading && styles.submitButtonDisabled, (!isLogin && !acceptedTerms) && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isLogin ? 'Entrar' : 'Criar Conta'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              testID="toggle-auth-mode"
              style={styles.switchButton}
              onPress={() => setIsLogin(!isLogin)}
            >
              <Text style={styles.switchText}>
                {isLogin ? 'Não tem conta? ' : 'Já tem conta? '}
                <Text style={styles.switchTextBold}>
                  {isLogin ? 'Criar conta' : 'Entrar'}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => setShowPrivacy(true)} style={styles.privacyLink}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#9CA3AF" />
            <Text style={styles.privacyLinkText}>Política de Privacidade</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>
            O primeiro utilizador registado será o administrador
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Privacy Policy Modal */}
      <Modal visible={showPrivacy} animationType="slide" transparent={true}>
        <View style={styles.privacyOverlay}>
          <View style={styles.privacyContent}>
            <View style={styles.privacyHeader}>
              <Text style={styles.privacyTitle}>Política de Privacidade</Text>
              <TouchableOpacity onPress={() => setShowPrivacy(false)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.privacySection}>Assembleia de Deus de Algés</Text>
              <Text style={styles.privacyDate}>Última atualização: Abril 2026</Text>

              <Text style={styles.privacyHeading}>1. Dados Recolhidos</Text>
              <Text style={styles.privacyText}>
                Recolhemos apenas os dados necessários para o funcionamento da aplicação: nome, endereço de email e senha (encriptada). Não recolhemos dados de localização, contactos ou outros dados pessoais do seu dispositivo.
              </Text>

              <Text style={styles.privacyHeading}>2. Finalidade</Text>
              <Text style={styles.privacyText}>
                Os seus dados são utilizados exclusivamente para: identificação na aplicação, gestão de acesso (utilizador/administrador) e comunicação de atividades da igreja.
              </Text>

              <Text style={styles.privacyHeading}>3. Armazenamento e Segurança</Text>
              <Text style={styles.privacyText}>
                As senhas são armazenadas de forma encriptada. Os dados são guardados em servidores seguros e não são partilhados com terceiros.
              </Text>

              <Text style={styles.privacyHeading}>4. Direitos do Utilizador (RGPD)</Text>
              <Text style={styles.privacyText}>
                Nos termos do Regulamento Geral sobre a Proteção de Dados (RGPD), tem direito a:{'\n'}
                • Aceder aos seus dados pessoais{'\n'}
                • Retificar dados incorretos{'\n'}
                • Eliminar a sua conta e todos os dados associados{'\n'}
                • Portabilidade dos dados{'\n'}
                • Retirar o consentimento a qualquer momento
              </Text>

              <Text style={styles.privacyHeading}>5. Eliminação de Conta</Text>
              <Text style={styles.privacyText}>
                Pode eliminar a sua conta a qualquer momento através da secção Admin da aplicação. Ao eliminar a conta, todos os seus dados pessoais serão permanentemente removidos.
              </Text>

              <Text style={styles.privacyHeading}>6. Contacto</Text>
              <Text style={styles.privacyText}>
                Para questões relacionadas com proteção de dados, contacte-nos através do email disponível na secção Igreja da aplicação.
              </Text>

              <Text style={styles.privacyHeading}>7. Consentimento</Text>
              <Text style={styles.privacyText}>
                Ao criar uma conta nesta aplicação, consente com a recolha e tratamento dos seus dados conforme descrito nesta política. Pode retirar o consentimento eliminando a sua conta.
              </Text>
            </ScrollView>
            <TouchableOpacity style={styles.privacyClose} onPress={() => setShowPrivacy(false)}>
              <Text style={styles.privacyCloseText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#B91C1C',
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#1F2937',
    borderRadius: 20,
    padding: 24,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputLabel: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151',
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    paddingVertical: 14,
  },
  submitButton: {
    backgroundColor: '#B91C1C',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  switchButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  switchTextBold: {
    color: '#B91C1C',
    fontWeight: '600',
  },
  footer: {
    color: '#6B7280',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  termsCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  termsCheckboxActive: {
    backgroundColor: '#B91C1C',
    borderColor: '#B91C1C',
  },
  termsText: {
    color: '#9CA3AF',
    fontSize: 13,
    flex: 1,
  },
  termsLink: {
    color: '#B91C1C',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  privacyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 6,
  },
  privacyLinkText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  privacyOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  privacyContent: {
    backgroundColor: '#1F2937',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 30,
    maxHeight: '90%',
  },
  privacyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    marginBottom: 16,
  },
  privacyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  privacySection: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  privacyDate: {
    color: '#6B7280',
    fontSize: 12,
    marginBottom: 20,
  },
  privacyHeading: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  privacyText: {
    color: '#D1D5DB',
    fontSize: 14,
    lineHeight: 22,
  },
  privacyClose: {
    backgroundColor: '#B91C1C',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  privacyCloseText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
