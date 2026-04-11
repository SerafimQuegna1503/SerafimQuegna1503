import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { pt } from 'date-fns/locale';
import { Event } from '../services/api';

interface EventCardProps {
  event: Event;
  onPress?: () => void;
}

const getEventTypeColor = (type: string) => {
  switch (type) {
    case 'culto':
      return '#8B5CF6';
    case 'jovens':
      return '#10B981';
    default:
      return '#3B82F6';
  }
};

const getEventTypeIcon = (type: string): keyof typeof Ionicons.glyphMap => {
  switch (type) {
    case 'culto':
      return 'book-outline';
    case 'jovens':
      return 'people-outline';
    default:
      return 'calendar-outline';
  }
};

export const EventCard: React.FC<EventCardProps> = ({ event, onPress }) => {
  const eventDate = parseISO(event.date);
  const typeColor = getEventTypeColor(event.event_type);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.dateContainer, { backgroundColor: typeColor }]}>
        <Text style={styles.dateDay}>{format(eventDate, 'd')}</Text>
        <Text style={styles.dateMonth}>{format(eventDate, 'MMM', { locale: pt }).toUpperCase()}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name={getEventTypeIcon(event.event_type)} size={16} color={typeColor} />
          <Text style={[styles.eventType, { color: typeColor }]}>
            {event.event_type.charAt(0).toUpperCase() + event.event_type.slice(1)}
          </Text>
        </View>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{event.description}</Text>
        <View style={styles.footer}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={14} color="#9CA3AF" />
            <Text style={styles.infoText}>{event.time}</Text>
          </View>
          {event.location && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={14} color="#9CA3AF" />
              <Text style={styles.infoText}>{event.location}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    flexDirection: 'row',
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  dateContainer: {
    width: 70,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  dateMonth: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  eventType: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  title: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  description: {
    color: '#9CA3AF',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    color: '#9CA3AF',
    fontSize: 12,
    marginLeft: 4,
  },
});
