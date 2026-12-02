import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { upcomingEvents } from '../events';
import ScreenLayout from './ScreenLayout';

export default function EventsScreen({ onBack, onEventPress, title = 'Events', heading = 'Upcoming Events', events = upcomingEvents }) {
  return (
    <ScreenLayout title={title} onBack={onBack}>
      <Text accessibilityRole="header" style={styles.heading}>{heading}</Text>
      {events.length === 0 && (
        <Text style={styles.location}>Open an event and tap its bookmark icon to save it here.</Text>
      )}
      {events.map((event) => (
        <TouchableOpacity
          key={event.id}
          accessibilityRole="button"
          onPress={() => onEventPress(event)}
          style={styles.card}
        >
          <Image source={event.image} style={styles.image} />
          <View style={styles.info}>
            <Text style={styles.date}>{event.date}</Text>
            <Text style={styles.name}>{event.title}</Text>
            <Text style={styles.location}>{event.location}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#747688" />
        </TouchableOpacity>
      ))}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 18, fontWeight: '700', color: '#120D26' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, backgroundColor: '#FFFFFF', borderRadius: 14 },
  image: { width: 78, height: 78, borderRadius: 10 },
  info: { flex: 1, gap: 4 },
  date: { color: '#4A43EC', fontWeight: '600' },
  name: { color: '#120D26', fontSize: 16, fontWeight: '700' },
  location: { color: '#747688' },
});
