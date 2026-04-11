# PRD - App Assembleia de Deus de Algés

## Visão Geral
App móvel da Assembleia de Deus de Algés para gestão de atividades, comunicados e conteúdos da igreja.

## Funcionalidades

### Autenticação
- Login com email e senha
- Registo de novos utilizadores
- Primeiro utilizador registado é automaticamente administrador
- Admins podem promover/remover outros admins
- Admins podem eliminar utilizadores

### Tabs (Separadores)

1. **Agenda** - Eventos da igreja (cultos, eventos gerais, eventos de jovens)
2. **Super Igreja** - Atividades e notícias das crianças (filtro por tipo: atividade/notícia)
3. **Comunicados** - Avisos e notícias (filtro: todos/importantes)
4. **Jovens** - Eventos específicos para jovens + Grupos/Células
5. **Plataforma** - Redes sociais, conteúdos multimédia, links rápidos
6. **Igreja** - Informações da igreja, localização, contactos, redes sociais
7. **Admin** (apenas admins) - Gestão de utilizadores, carregar dados de exemplo

### Permissões
- **Utilizadores normais**: Visualizar todo o conteúdo
- **Administradores**: Criar, editar e eliminar conteúdo em todas as abas + Gerir utilizadores

## Stack Técnico
- Frontend: React Native (Expo Router)
- Backend: FastAPI + MongoDB
- Autenticação: Token-based (Bearer)
