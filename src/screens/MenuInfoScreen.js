import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ScreenLayout from './ScreenLayout';

const pages = {
  contact: {
    title: 'Contact Us',
    sections: [
      { title: 'Event and ticket questions', text: 'Open the event details to see its venue, schedule, and organizer.' },
      { title: 'Help with EventHub', text: 'Find answers for searching the map, saving events, and managing your account in Help & FAQs.' },
      { title: 'Sample support email', text: 'support@eventhub.example' },
    ],
  },
  settings: {
    title: 'Settings',
    sections: [{ title: 'Account' }],
  },
  help: {
    title: 'Help & FAQs',
    sections: [
      { title: 'How do I find events?', text: 'Open Events or choose a category on the Explore screen.' },
      { title: 'How do I save an event?', text: 'Open its details and tap the bookmark icon. Your saved events appear under Bookmark during this session.' },
      { title: 'How do I find a place in Đà Nẵng?', text: 'Open Map, enter a place or street name, then tap the search icon.' },
      { title: 'How do I sign out?', text: 'Tap Sign Out in the menu or on your profile.' },
    ],
  },
  upgrade: {
    title: 'Upgrade Pro',
    sections: [
      { title: 'Pro plan preview', text: 'Example benefits for a future plan. Purchases are unavailable in this demo.' },
      { title: 'Early event access', text: 'Get notified when selected events open for early registration.' },
      { title: 'Event reminders', text: 'Receive reminders before events you save.' },
    ],
  },
};

export default function MenuInfoScreen({ page, onBack, onProfilePress }) {
  const { title, sections } = pages[page];

  return (
    <ScreenLayout title={title} onBack={onBack}>
      {sections.map((section) => (
        <View key={section.title} style={styles.card}>
          <Text style={styles.title}>{section.title}</Text>
          {section.text ? <Text style={styles.text}>{section.text}</Text> : null}
          {page === 'settings' && (
            <TouchableOpacity accessibilityRole="button" onPress={onProfilePress} style={styles.action}>
              <Text style={styles.actionText}>View profile</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 8, borderRadius: 14, backgroundColor: '#FFFFFF' },
  title: { fontSize: 16, fontWeight: '700', color: '#120D26' },
  text: { color: '#747688', lineHeight: 21 },
  action: { alignSelf: 'flex-start', paddingVertical: 8 },
  actionText: { color: '#4A43EC', fontWeight: '600' },
});
